// 1. 确保引入 CryptoJS
// 在HTML中添加: <script src="https://cdnjs.cloudflare.com/ajax/libs/crypto-js/4.1.1/crypto-js.min.js"></script>
// 或在Node.js中: const CryptoJS = require('crypto-js');

const serverurl = "D:/Project/test/src/apiserver/newsvr-2025.txt";

function decryptCurrentApi(encryptedText) {
    const dynamicKey = CryptoJS.MD5("diosfjckwpqpdfjkvnqQjsik").toString();
    const decrypted = CryptoJS.AES.decrypt(
        encryptedText,
        CryptoJS.enc.Utf8.parse(dynamicKey),
        { mode: CryptoJS.mode.ECB }
    );
    return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
}

function decryptData(timestamp, cipherText) {
    const templates = ["185Hcomic3PAPP7R", "18comicAPPContent"];
    for (const template of templates) {
        try {
            const key = CryptoJS.MD5(timestamp + template).toString();
            const decrypted = CryptoJS.AES.decrypt(
                cipherText,
                CryptoJS.enc.Utf8.parse(key),
                { mode: CryptoJS.mode.ECB }
            );
            const result = decrypted.toString(CryptoJS.enc.Utf8);
            if (result && result.trim()) {
                return JSON.parse(result);
            }
        } catch (e) {
            // 静默继续尝试
        }
    }
    throw new Error("所有模板解密失败");
}

// 复1: 修正 fetch 拼写错误修
const getApiServer = fetch(serverurl)
    .then(response => response.text())
    .then(encrypted => {
        const ApiServerList = decryptCurrentApi(encrypted);
        return ApiServerList;
    })
    .then(ApiServerList => {
        const Server = ApiServerList.Server;
        return Server[1];
    });

getApiServer
    .then(ApiServer => {
        const timestamp = Math.floor(Date.now() / 1000);
        const token = CryptoJS.MD5(timestamp + "185Hcomic3PAPP7R").toString();

        return fetch(`https://${ApiServer}/chapter?id=426871`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'tokenParam': timestamp + "," + "2.00.3",
                'token': token
            }
        });
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        return response.json();
    })
    .then(ApiData => {
        // 修复2: 修正变量名错误
        if (ApiData && ApiData.data && typeof ApiData.data === 'string') {
            const timestamp = Math.floor(Date.now() / 1000);
            try {
                return decryptData(timestamp, ApiData.data);
            } catch (error) {
                console.warn('解密失败，返回原始数据:', error.message);
                return ApiData.data;
            }
        }
        return ApiData;
    })
    .then(result => {
        console.log('最终结果:', result);
    })
    .catch(error => {
        console.error('请求失败:', error.message);
    });