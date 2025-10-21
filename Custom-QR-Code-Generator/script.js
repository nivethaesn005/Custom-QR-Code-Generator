const canvas = document.getElementById('qr-canvas');
const ctx = canvas.getContext('2d');
const qrText = document.getElementById('qr-text');
const styleSelect = document.getElementById('style-select');
const logoUpload = document.getElementById('logo-upload');
const generateBtn = document.getElementById('generate-btn');
const downloadContainer = document.getElementById('download-container');
const downloadBtn = document.getElementById('download-btn');

generateBtn.addEventListener('click', () => {
    const text = qrText.value.trim();
    const style = styleSelect.value;
    const logoFile = logoUpload.files[0];

    if (!text) return alert("Please enter text or URL");

    const qr = qrcode(0, 'H');
    qr.addData(text);
    qr.make();

    const moduleCount = qr.getModuleCount();
    const size = 300;
    const cellSize = size / moduleCount;

    canvas.width = size;
    canvas.height = size;
    ctx.clearRect(0, 0, size, size);

    downloadContainer.style.display = "block"; // show after generating

    switch(style) {
        case "classic":
            drawClassic(qr, cellSize);
            break;
        case "gradient":
            drawGradient(qr, cellSize);
            break;
        case "logo":
            drawClassic(qr, cellSize);
            if (logoFile) drawLogo(logoFile);
            break;
        case "fullImage":
            if (!logoFile) return alert("Upload image for Full-Image QR");
            drawFullImageQR(qr, cellSize, logoFile);
            break;
        case "shapes":
            drawShapeQR(qr, cellSize);
            break;
    }
});

// --- Draw Functions ---
function drawClassic(qr, cellSize){
    for(let r=0;r<qr.getModuleCount();r++){
        for(let c=0;c<qr.getModuleCount();c++){
            ctx.fillStyle = qr.isDark(r,c) ? "#000" : "#fff";
            ctx.fillRect(c*cellSize,r*cellSize,cellSize,cellSize);
        }
    }
}

function drawGradient(qr, cellSize){
    const grad = ctx.createLinearGradient(0,0,canvas.width,canvas.height);
    grad.addColorStop(0,"#ff4e50");
    grad.addColorStop(1,"#f9d423");
    for(let r=0;r<qr.getModuleCount();r++){
        for(let c=0;c<qr.getModuleCount();c++){
            ctx.fillStyle = qr.isDark(r,c) ? grad : "#fff";
            ctx.fillRect(c*cellSize,r*cellSize,cellSize,cellSize);
        }
    }
}

function drawLogo(file){
    const reader = new FileReader();
    reader.onload = e=>{
        const img = new Image();
        img.src = e.target.result;
        img.onload = ()=>{
            const logoSize = canvas.width*0.2;
            ctx.drawImage(img,canvas.width/2-logoSize/2,canvas.height/2-logoSize/2,logoSize,logoSize);
        }
    }
    reader.readAsDataURL(file);
}

function drawFullImageQR(qr, cellSize, file){
    const reader = new FileReader();
    reader.onload = e => {
        const img = new Image();
        img.src = e.target.result;
        img.onload = () => {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

            for(let r=0; r<qr.getModuleCount(); r++){
                for(let c=0; c<qr.getModuleCount(); c++){
                    if(qr.isDark(r,c)){
                        ctx.fillStyle = "#000";
                        ctx.fillRect(c*cellSize, r*cellSize, cellSize, cellSize);
                    }
                }
            }
        }
    }
    reader.readAsDataURL(file);
}

function drawShapeQR(qr,cellSize){
    for(let r=0;r<qr.getModuleCount();r++){
        for(let c=0;c<qr.getModuleCount();c++){
            const x = c*cellSize;
            const y = r*cellSize;
            ctx.fillStyle = qr.isDark(r,c) ? "#000" : "#fff";
            ctx.beginPath();
            ctx.arc(x+cellSize/2,y+cellSize/2,cellSize/2,0,2*Math.PI);
            ctx.fill();
        }
    }
}

downloadBtn.addEventListener('click',()=>{
    const link = document.createElement('a');
    link.download="qr-code.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
});
