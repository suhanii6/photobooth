const croppers = [null, null, null];
const images = [null, null, null];
const croppedImages = [null, null, null];

let currentFilter = ""; 

function loadImage(input, index) {
  const file = input.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    const imgEl = document.getElementById(`image${index + 1}`);
    imgEl.src = reader.result;
    images[index] = imgEl;

    if (croppers[index]) croppers[index].destroy();

    croppers[index] = new Cropper(imgEl, {
      aspectRatio: 4/3,
      viewMode: 1,
      autoCropArea: 1,
      background: false,
    });
  };
  reader.readAsDataURL(file);
}

function applyFilters() {
  const brightness = document.getElementById("brightness").value;
  const contrast = document.getElementById("contrast").value;
  const saturation = document.getElementById("saturation").value;

  images.forEach(img => {
    if (img) {
      img.style.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
    }
  });
}

document.getElementById("saturation").addEventListener("input", applyFilters);

document.getElementById("brightness").addEventListener("input", applyFilters);
document.getElementById("contrast").addEventListener("input", applyFilters);

function previewCrop(index) {
  if (!croppers[index]) return;
  const canvas = croppers[index].getCroppedCanvas();
  if (!canvas) return;
  const imgEl = images[index];
  imgEl.src = canvas.toDataURL();
  croppedImages[index] = canvas;
  croppers[index].destroy();
  croppers[index] = null;
}

function generatePreview() {
  const canvas = document.getElementById("previewCanvas");
  const ctx = canvas.getContext("2d");

  const finalImages = croppedImages.map((c, i) => c || images[i]).filter(i => i);

  if (finalImages.length === 0) return alert("Crop or upload at least one image!");

  const width = 350;
  const spacing = 15;
  const border = 10; 
  const bottomSpace = 130; 

  let totalHeight = bottomSpace + spacing / 2;
  finalImages.forEach(img => {
    const h = (img.height * width) / img.width;
    totalHeight += h + spacing;
  });

  canvas.width = width + border * 2 ;
  canvas.height = totalHeight;

  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width + 20, canvas.height);

const brightness = document.getElementById("brightness").value;
const contrast = document.getElementById("contrast").value;
const saturation = document.getElementById("saturation").value;

ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;

  let y = spacing / 2;
  finalImages.forEach(img => {
    const h = (img.height * width) / img.width;
    ctx.drawImage(img, border, y, width, h);
    y += h + spacing;
  });
}


function downloadStrip() {
  const canvas = document.getElementById("previewCanvas");
  if (!canvas.width || !canvas.height) return alert("Generate preview first!");
  const link = document.createElement("a");
  link.download = "photobooth.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}

document.getElementById("upload1").addEventListener("change", e => loadImage(e.target, 0));
document.getElementById("upload2").addEventListener("change", e => loadImage(e.target, 1));
document.getElementById("upload3").addEventListener("change", e => loadImage(e.target, 2));

document.getElementById("generate").addEventListener("click", generatePreview);
document.getElementById("download").addEventListener("click", downloadStrip);
