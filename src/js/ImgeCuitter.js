// ==================== 配置参数 ====================
const jmid = '426871';
const imgid = '00001';
const imgurl = "file:///D:/Project/test/src/img/426871/00001.webp";

// ==================== 计算分割数量 ====================
function calculateLayers(jmid, imgid) {
    // 如果 jmid < 268850，不需要分割
    if (parseInt(jmid) < 220980) {
        return null;
    }
    
    const jmimgaddid = jmid + imgid;
    const hash = CryptoJS.MD5(jmimgaddid).toString();
    const asciiCode = hash.charAt(hash.length - 1).charCodeAt(0);
    
    let layers;
    if (parseInt(jmid) >= 220980 && parseInt(jmid) < 268850) {
        layers = 10;
    } else if (parseInt(jmid) >= 268850 && parseInt(jmid) <= 421925) {
        layers = asciiCode % 10;
    } else {
        layers = asciiCode % 8;
    }
    
    return (layers >= 0 && layers <= 9) ? layers * 2 + 2 : 10;
}

// ==================== 处理图片 ====================
function processImage(url, jmid, imgid) {
    const layers = calculateLayers(jmid, imgid);
    
    // 如果不需要分割，直接显示原图
    if (layers === null) {
        console.log('jmid < 268850，直接显示原图');
        const img = document.createElement('img');
        img.src = url;
        img.style.display = "block";
        img.style.maxWidth = "100%";
        img.style.height = "auto";
        img.crossOrigin = "anonymous";
        document.body.appendChild(img);
        return;
    }
    
    // 需要分割
    console.log('分割数量:', layers);
    const img = new Image();
    img.crossOrigin = "anonymous";
    
    img.onload = function() {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        canvas.style.display = "block";
        canvas.style.maxWidth = "100%";
        canvas.style.height = "auto";
        
        const totalH = img.naturalHeight;
        const totalW = img.naturalWidth;
        const remainder = totalH % layers;
        const tileW = totalW;
        
        for (let i = 0; i < layers; i++) {
            let tileH = Math.floor(totalH / layers);
            let targetY = tileH * i;
            let sourceY = totalH - tileH * (i + 1) - remainder;
            
            if (i === 0) {
                tileH += remainder;
            } else {
                targetY += remainder;
            }
            
            ctx.drawImage(img, 0, sourceY, tileW, tileH, 0, targetY, tileW, tileH);
        }
        
        document.body.appendChild(canvas);
        console.log('✅ 分割完成');
    };
    
    img.onerror = function() {
        console.error('❌ 图片加载失败');
    };
    
    img.src = url;
}

// ==================== 执行 ====================
processImage(imgurl, jmid, imgid);