// The two images are static captures. All annotations are in 400 × 600 canvas coordinates.
const panel = document.querySelector('#explanation')
const fields = [...panel.querySelectorAll('h3, p, dd')]
const stages = [
  fields.map(field => field.textContent),
  ['Browser processing', 'The browser fits the decoded pixels onto a 400 × 600 canvas. The dashed outline shows the area the model receives.',
    'The canvas lives in browser memory while the preview is active.',
    'Change modes to clear the preview. With a personal photo, you can also choose Remove Photo.',
    'The sample task uses this canvas size. Live video has different dimensions.'],
  ['Pose landmarks', 'MediaPipe reads the image and estimates body positions. Four dots show the shoulder and hip coordinates used as guides for clothing.',
    'Estimation runs in the browser. Photo guides can remain in memory while you adjust the preview. Changing modes clears the preview state.',
    'Choose the mannequin to avoid processing a personal image.',
    'These four coordinates come from a run on this sample, rounded to pixels. The lines are annotations.'],
  ['Garment placement', 'The shoulder positions guide where to draw the top. The dashed box shows its position and size, including transparent space around the fabric.',
    'The browser holds the drawing settings for the current preview. Switching modes resets the preview.',
    'Drag the top or adjust its position and size with sliders.',
    'The sample drawing started at (135, 100) and measured 124 × 164 pixels. This is a drawing area, not a body measurement.'],
  ['Rendered preview', 'The browser draws the garment over the mannequin to show the outfit. The guide points are no longer visible.',
    'The combined image stays in the browser during preview. A file you choose to download can remain on your device.',
    'Switch modes to clear the preview. Stop Camera ends a live stream.',
    'This is the sample output. Network checks cover tested paths, not every browser or future version.']
]
function showStage() {
  const index = [...document.querySelectorAll('#steps input')].findIndex(input => input.checked)
  const visible = {frame: index === 1, points: index === 2 || index === 3, box: index === 3}
  for (const [id, show] of Object.entries(visible)) {
    document.getElementById(id).setAttribute('visibility', show ? 'visible' : 'hidden')
  }
  document.querySelector('#sample').setAttribute('href', index >= 3 ? 'final.png' : 'raw.png')
  document.querySelector('#scene').textContent = stages[index][1]
  fields.forEach((field, i) => { field.textContent = stages[index][i] })
}

function describeScenario() {
  const [data, recipient, purpose, retention] = document.querySelectorAll('#conditions select')
  const actor = ['Your device', 'The retailer', 'A third-party analytics provider'][recipient.selectedIndex]
  const action = recipient.selectedIndex === 0 ? 'use' : 'receive and use'
  const duration = ['only for this session', 'for 30 days', 'indefinitely'][retention.selectedIndex]
  const pronoun = data.selectedIndex === 0 ? 'it' : 'them'
  document.querySelector('#scenario').textContent =
    `${actor} would ${action} your ${data.value.toLowerCase()} for ${purpose.value.toLowerCase()} and keep ${pronoun} ${duration}.`
}
document.querySelector('#steps').addEventListener('change', showStage)
document.querySelector('#conditions').addEventListener('change', describeScenario)
window.addEventListener('pageshow', () => {
  showStage()
  describeScenario()
})
