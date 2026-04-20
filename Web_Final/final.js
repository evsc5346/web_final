//gets the elements from the html file so you can use them in the js file
const bar = document.getElementById("bar");
const knob = document.getElementById("knob");
const fill = document.getElementById("fill");
const readout = document.getElementById("readout");
const saveBtn = document.getElementById("saveBtn");
const savedDisplay = document.getElementById("savedDisplay");

//defines the area that the knob can move in and the size of the bar and knob
const BAR_WIDTH = 360;
const KNOB_SIZE = 34;
const MIN_X = KNOB_SIZE / 2;
const MAX_X = BAR_WIDTH - KNOB_SIZE / 2;

//variables for the physics and dragging state
let angle = 0;
let knobX = BAR_WIDTH / 2;
let velocity = 0;

//makes it so you arent dragging the knob when you click somewhere else on the page
let dragging = false;
let startMouseX = 0;
let startAngle = 0;

//makes sure the value cant be too high or low
function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

//calculates the volume based on the position of the knob in the box
function getVolume() {
  return Math.round(((knobX - MIN_X) / (MAX_X - MIN_X)) * 100);
}

//repeatedly reloads the UI to show the changes in the bar, knob, fill, and text
function updateUI() {
  bar.style.transform = `rotate(${angle}deg)`;
  knob.style.left = `${knobX}px`;
  fill.style.width = `${(knobX / BAR_WIDTH) * 100}%`;
  readout.textContent = `Volume: ${getVolume()}%`;
}

//physics loop; simulates the effect of gravity and friction on the knob when the bar is tilted
function physicsStep() {
  const radians = angle * Math.PI / 180;
  const gravity = Math.sin(radians) * 0.22;

  velocity *= 0.985; //can't be 1 cause then it wont slow down
  velocity += gravity;
  knobX += velocity;

  //checks if the knob has hit the left or right edge and bounces it back with smaller velocity
  if (knobX <= MIN_X) {
    knobX = MIN_X;
    velocity *= -0.55;
  }

  if (knobX >= MAX_X) {
    knobX = MAX_X;
    velocity *= -0.55;
  }

  updateUI();
  requestAnimationFrame(physicsStep);
}

//makes it so when you click and drag the bar, it changes the angle and updates the position of the knob 
bar.addEventListener("mousedown", (e) => {
  dragging = true;
  startMouseX = e.clientX;
  startAngle = angle;
});

//checks if youre dragging the bar, and if so then tracks how much the mouse has moved and changes the angle of the bar based on that movement, while also making sure the angle stays within the limits
window.addEventListener("mousemove", (e) => {
  if (!dragging) return;
  const dx = e.clientX - startMouseX;
  angle = clamp(startAngle + dx * 0.35, -85, 85);
});

//if you let go of the mouse, set dragging to false
window.addEventListener("mouseup", () => {
  dragging = false;
});

//if you click the save button, take current volume and display it
saveBtn.addEventListener("click", () => {
  const volume = getVolume();
  localStorage.setItem("savedVolume", volume);
  savedDisplay.textContent = `Saved Volume: ${volume}%`;
});

//if you reload the page, chcks to see if you already saved a volume and displays it
window.addEventListener("load", () => {
  const saved = localStorage.getItem("savedVolume");
  if (saved !== null) {
    savedDisplay.textContent = `Saved Volume: ${saved}%`;
    knobX = MIN_X + (saved / 100) * (MAX_X - MIN_X);
  }
});

//starts the UI and physics loops
updateUI();
physicsStep();