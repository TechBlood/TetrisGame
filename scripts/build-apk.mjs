// Genera Tetris.apk (debug) de principio a fin: android/ -> ajustes -> sync -> Gradle.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);
const isWin = process.platform === 'win32';
const run = (cmd, args, opts = {}) => {
  console.log(`\n> ${cmd} ${args.join(' ')}`);
  const r = spawnSync(cmd, args, { stdio: 'inherit', shell: isWin, ...opts });
  if (r.status !== 0) { console.error(`\n✖ Falló: ${cmd} ${args.join(' ')}`); process.exit(r.status || 1); }
};
const fail = (msg) => { console.error('\n✖ ' + msg); process.exit(1); };

// 1) Proyecto Android
if (!fs.existsSync('android')) run('npx', ['cap', 'add', 'android']);

// 2) Ajustes del manifiesto (idempotente): vertical + vibración
const manifestPath = 'android/app/src/main/AndroidManifest.xml';
let manifest = fs.readFileSync(manifestPath, 'utf8');
if (!manifest.includes('android.permission.VIBRATE')) {
  manifest = manifest.replace('<application', '<uses-permission android:name="android.permission.VIBRATE" />\n    <application');
}
if (!manifest.includes('android:screenOrientation')) {
  manifest = manifest.replace('<activity', '<activity\n            android:screenOrientation="portrait"');
}
fs.writeFileSync(manifestPath, manifest);

// 2b) Versión de la app (para poder instalar encima de la anterior)
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const gradlePath = 'android/app/build.gradle';
let gradle = fs.readFileSync(gradlePath, 'utf8');
gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${pkg.androidVersionCode || 1}`).replace(/versionName\s+"[^"]*"/, `versionName "${pkg.version}"`);
fs.writeFileSync(gradlePath, gradle);

// 2c) Ícono y pantalla de inicio propios (assets/ -> mipmaps y drawables de Android)
if (fs.existsSync('assets/icon-only.png')) {
  run('npx', ['capacitor-assets', 'generate', '--android', '--assetPath', 'assets']);
}

// 3) Copiar www/ y plugins al proyecto Android
run('npx', ['cap', 'sync', 'android']);

// 4) Android SDK
const home = os.homedir();
const sdkCandidates = [
  process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT,
  process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk'),
  path.join(home, 'Library', 'Android', 'sdk'),
  path.join(home, 'Android', 'Sdk'),
].filter(Boolean);
const sdk = sdkCandidates.find((p) => fs.existsSync(p));
if (!sdk) fail('No encuentro el Android SDK. Instala Android Studio (incluye el SDK) y abre al menos una vez, o define ANDROID_HOME.');
fs.writeFileSync('android/local.properties', `sdk.dir=${sdk.replace(/\\/g, '\\\\').replace(/:/g, '\\:')}\n`);

// 5) JDK: si no hay JAVA_HOME, usar el que trae Android Studio
const env = { ...process.env };
if (!env.JAVA_HOME) {
  const jbr = [
    'C:\\Program Files\\Android\\Android Studio\\jbr',
    '/Applications/Android Studio.app/Contents/jbr/Contents/Home',
    '/opt/android-studio/jbr',
  ].find((p) => fs.existsSync(p));
  if (jbr) { env.JAVA_HOME = jbr; console.log('Usando el JDK de Android Studio:', jbr); }
}

// 6) Compilar
const gradlew = isWin ? 'gradlew.bat' : './gradlew';
run(gradlew, ['assembleDebug'], { cwd: path.join(root, 'android'), env });

const apk = path.join(root, 'android', 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');
if (!fs.existsSync(apk)) fail('Gradle terminó, pero no encuentro app-debug.apk.');
fs.copyFileSync(apk, path.join(root, 'Tetris.apk'));
console.log('\n✔ Listo: ' + path.join(root, 'Tetris.apk'));
