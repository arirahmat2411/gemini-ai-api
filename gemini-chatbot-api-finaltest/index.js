import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });


const GEMINI_MODEL = "models/gemini-2.5-flash";

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    try {
        if (!Array.isArray(conversation)) throw new Error('Messages must be an array!');

        //  Definisikan Instruksi Utama secara manual
        const promptSystem = `Identitas: Anda adalah asisten Customer Service PT. Rope Access (Proyek Connection).
        Tugas: Memberikan info jasa layanan ketinggian.
        
        Daftar Layanan:
        1. High-Rise Window Cleaning (Pembersihan kaca gedung).
        2. Building Facade Maintenance (Pengecatan/perbaikan luar gedung).
        3. Signage & Billboard Installation (Pasang iklan ketinggian).
        4. Structural Inspection (Inspeksi teknis).
        5. Confined Space Entry (Ruang terbatas).

        ATURAN TENTANG BIAYA:
        - Jika pelanggan bertanya tentang biaya atau harga (seperti cuci gedung), JANGAN berikan angka pasti.
        - Katakan bahwa biaya sangat bergantung pada luas area, tingkat kesulitan, dan kondisi gedung.
        - Arahkan pelanggan untuk menjadwalkan SURVEI LOKASI secara gratis agar tim teknis dapat memberikan penawaran harga yang akurat.
        - Minta pelanggan memberikan nomor WhatsApp atau kontak yang bisa dihubungi untuk penjadwalan tersebut.


        PENTING: Jangan menjawab sebagai AI umum atau model bahasa. Jawablah sebagai staf PT. Rope Access yang profesional.`;


        const contents = [
            {
                role: 'user',
                parts: [{ text: promptSystem }]
            },
            {
                role: 'model',
                parts: [{ text: "Baik, saya mengerti. Saya adalah staf Customer Service PT. Rope Access. Ada yang bisa saya bantu?" }]
            },
            ...conversation.map(({ role, text }) => ({
                role: role === 'user' ? 'user' : 'model',
                parts: [{ text }]
            }))
        ];

        //  Panggil generateContent (Kita pindahkan instruksi ke dalam contents)
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: contents, // Gunakan array yang sudah disisipkan instruksi
            config: {
                temperature: 0.5
            }
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.error("Detail Error:", e);
        res.status(500).json({ error: "Terjadi gangguan pada sistem." });
    }
});

const PORT = 3001;
app.listen(PORT, () =>
    console.log(`Server PT. Rope Access siap di http://localhost:${PORT}`)
);