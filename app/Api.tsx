import axios from "axios"
import CryptoJS from "crypto-js";

const DUAL = "dadaxon1996@";
const url = 'http://localhost:6060/'
// const url = 'http://192.168.0.254:6060/'

export const Api = {
    async get(data: object, path: string) {
        const token = helpFunctions.getItems('tokenAuth');
        if (token) {
            const result = await axios.get(url + path, {
                headers: { Authorization: `Bearer ${token}` },
                params: data
            });
            return result;
        } else {
            return false;
        }
    },

    async show(path: string, id: number | string) {
        const token = helpFunctions.getItems('tokenAuth');
        const result = await axios.get(url + path + id, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return result;
    },

    async query_params(path: string, id: number | string, query: string) {
        const token = helpFunctions.getItems('tokenAuth');
        if (token) {
            const result = await axios.get(url + path + id + query, {
                headers: { Authorization: `Bearer ${token}` }
            });
            return result;
        } else {
            return false;
        }
    },

    async post(data: object, path: string) {
        const token = helpFunctions.getItems('tokenAuth');
        if (token) {
            const result = await axios.post(url + path, data, {
                headers: { Authorization: `Bearer ${token}` }
            });
            return result;
        } else {
            return false;
        }
    },

    async login(data: object, path: string) {
        const result = await axios.post(url + path, data);
        return result;
    },

    async authToken(path: string) {        
        const token = helpFunctions.getItems('tokenAuth');
        const result = await axios.post(url + path, {}, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return result;
    },

    async authTokenGet(path: string) {
        const token = helpFunctions.getItems('tokenAuth');
        const result = await axios.get(url + path, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return result;
    },

    async put(data: object, path: string, id: number | string) {
        const token = helpFunctions.getItems('tokenAuth');
        if (token) {
            const result = await axios.put(url + path + id, data, {
                headers: { Authorization: `Bearer ${token}` }
            });
            return result;
        } else {
            return false;
        }
    },

    async delete(path: string, id: number | string) {
        const token = helpFunctions.getItems('tokenAuth');
        if (token) {
            const result = await axios.delete(url + path + id, {
                headers: { Authorization: `Bearer ${token}` }
            });
            return result;
        } else {
            return false;
        }
    }
};


export const authSession = () => {
    const deviceData = helpFunctions.getItems('deviceData');
    return {
        deviceData: deviceData ? JSON.parse(deviceData) : []
    }
}

export const helpFunctions = {
    get_url () {
        return url;
    },
    encrypted_sha256 (text: any) {
        return CryptoJS.AES.encrypt(String(text), DUAL).toString();
    },
    decrypted_sha256(encrypted: string) {
        const bytes = CryptoJS.AES.decrypt(encrypted, DUAL);
        return bytes.toString(CryptoJS.enc.Utf8);
    },
    randoms () {
        const random = Math.floor(Math.random() * 100000000);
        return random;
    },
    storage (name: string, value: any) {
        sessionStorage.setItem(name, value);
    },

    getItems (name: string) {
        const result = sessionStorage.getItem(name);
        return result;
    },
    
    logout (name: string) {
        localStorage.clear()
        sessionStorage.clear()
        window.location.href = "/";
    }
}

export const sessionApi = {
     async capabilities (data: object, path: string) {
        try {
            const res = await axios.post(url + path, data);
            return res.data;
        } catch (err) {
            console.log("Xato capabilities dan:");
        }
    },

    async intervalFn (data: object, path: string) {
        try {
            const res = await axios.post(url + path, data);
            return res.data;
        } catch (err) {
            console.log("Xato intervalFn dan:");
        }
    },

    async getUser (data: object, path: string) {
        try {
            const res = await axios.post(url + path, data);
            return res.data;
        } catch (err) {
            console.log("Xato getUser dan:");
        }
    },

    async getPhoto(data: object, path: string) {
        try {
            const res = await axios.post(url + path, data);
            return res.data;
        } catch (err) {
            console.log("Xato getPhoto dan:");
        }
    },

    async uplade (data: object, path: string) {
        try {
            const result = await axios.post(url + path, data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return result;
        } catch (error) {
            console.log(error || '');
        }
    },
};