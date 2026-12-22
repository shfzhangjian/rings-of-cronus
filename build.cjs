// Build the published game or a self-contained HTML file from the same scene.
const fs = require('node:fs')
const path = require('node:path')
const { buildSync } = require('esbuild')
const root = __dirname
const offline = process.argv.includes('--offline')
const check = process.argv.includes('--check')
const read = file => fs.readFileSync(path.join(root, file))
const text = file => read(file).toString('utf8').replace(/\r\n/g, '\n')
const data = (file, type) => 'data:' + type + ';base64,' + read(file).toString('base64')

function emit(name, contents) {
  const file = path.join(root, name)
  if (check) {
    if (!read(name).equals(Buffer.from(contents))) throw new Error(name + ' differs from the build. Run npm run build.')
    console.log('Verified', name)
    return
  }
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, contents)
  console.log('Built', name)
}

const result = buildSync({
  absWorkingDir: path.join(root, 'src'),
  entryPoints: ['game.js'],
  bundle: true,
  format: 'iife',
  target: 'es2020',
  minify: true,
  write: false
})
let js = result.outputFiles[0].text
for (const name of ['cloud', 'ice', 'matter']) {
  const file = name + '.png'
  if (!fs.existsSync(path.join(root, file))) throw new Error('Missing ' + file)
  js = js.replace('__' + name.toUpperCase(), offline ? data(file, 'image/png') : './' + file)
}
js = js.replace('__asset_song', data('src/ride.mp3', 'audio/mpeg'))

const shell = text('src/shell.html')
const start = shell.lastIndexOf('<script>')
const end = shell.indexOf('</script>', start)
if (start < 0 || end < 0 || !shell.slice(start, end).includes('/*CODE*/')) {
  throw new Error('The launch script in src/shell.html must contain /*CODE*/.')
}
const launch = shell.slice(start + 8, end).replace('/*CODE*/', () => js.replace(/<\/script/gi, '<\\/script'))
if (offline) {
  emit('offline/index.html', shell.slice(0, start + 8) + launch + shell.slice(end))
} else {
  const header = shell.slice(0, start).replace('<style>', () => text('src/share.html') + '<style>')
  const loader = `<script src="./cronus.js" defer onerror="window.bootError('The game download was interrupted. Check your connection and reload.')"></script>`
  emit('cronus.js', launch)
  emit('index.html', header + loader + shell.slice(end + 9))
}
