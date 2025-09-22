export default async function handler(req, res) { 
  res.setHeader('Access-Control-Allow-Origin', '*'); 
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS'); 
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type'); 
 
  if (req.method === 'OPTIONS') return res.status(200).end(); 
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' }); 
 
  try { 
    const { messages, worldName } = req.body; 
 
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, { 
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' }, 
      body: JSON.stringify({ 
        contents: [{ parts: [{ text: `Ты ассистент в мире ${worldName}. ${messages.map(m => `${m.role}: ${m.content}`).join('\n')}` }] }] 
      }) 
    }); 
 
    const data = await response.json(); 
 
    res.json({ 
      message: { content: data.candidates[0].content.parts[0].text }, 
      usage: { total_tokens: data.usageMetadata?.totalTokenCount || 50 } 
    }); 
  } catch (error) { 
    res.status(500).json({ 
      message: { content: `Ошибка API: ${error.message}` }, 
      usage: { total_tokens: 20 } 
    }); 
  } 
} 
