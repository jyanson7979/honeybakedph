export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    // TWO SEPARATE BINS - WALANG SPACE SA DULO
    const SHOP_BIN_ID   = process.env.JSONBIN_SHOP_BIN_ID   || '6a1ee92bda38895dfe7bf255';
    const CUSTOM_BIN_ID = process.env.JSONBIN_CUSTOM_BIN_ID || '6a1ee92bf5f4af5e29ad7437';
    const API_KEY       = process.env.JSONBIN_API_KEY       || '$2a$10$abEC7uvw/Cged3j1FxhyY.txG5oddE65MY4TUfNfBurIM0AuJiRUm';

    // Check which bin to use based on query parameter
    const type = req.query.type || 'shop';
    
    let BIN_ID = type === 'custom' ? CUSTOM_BIN_ID : SHOP_BIN_ID;
    const BASE = `https://api.jsonbin.io/v3/b/${BIN_ID.trim()}`;  // added .trim() for safety

    const headers = {
        'Content-Type':     'application/json',
        'X-Master-Key':     API_KEY,
    };

    try {
        if (req.method === 'GET') {
            const response = await fetch(BASE, { headers });
            const data = await response.json();
            
            // Return the array directly
            let result = data.record;
            
            // Handle different data structures
            if (Array.isArray(result)) {
                // Already an array, good!
                return res.status(200).json(result);
            }
            
            // If it's an object, extract the array
            if (type === 'custom') {
                result = result.custom || result.shop || [];
            } else {
                result = result.shop || result.custom || [];
            }
            
            return res.status(200).json(result);
        }

        if (req.method === 'PUT') {
            const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
            
            // Save as direct array (mas simple)
            // I-save as { shop: array } or { custom: array } para may structure
            let dataToSave = {};
            if (type === 'custom') {
                dataToSave = { custom: body };
            } else {
                dataToSave = { shop: body };
            }
            
            const response = await fetch(BASE, {
                method: 'PUT',
                headers,
                body: JSON.stringify(dataToSave),
            });
            const data = await response.json();
            return res.status(200).json(data.record);
        }

        return res.status(405).json({ error: 'Method not allowed' });

    } catch (err) {
        console.error('API Error:', err);
        return res.status(500).json({ error: err.message });
    }
}