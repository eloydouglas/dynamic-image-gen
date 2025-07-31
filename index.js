import { createCanvas } from 'canvas';
import express from 'express';
import * as fs from 'fs';
import { randomUUID } from 'crypto';

const app = express();
const port = 4001;

// Function to generate image with all parameters
function generateImage(params) {
  const canvas = createCanvas(400, 300);
  const ctx = canvas.getContext('2d');

  // Fill background with light blue
  ctx.fillStyle = '#87CEEB';
  ctx.fillRect(0, 0, 400, 300);

  // Set text properties
  ctx.fillStyle = 'black';
  ctx.font = '24px Arial';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  // Draw title
  ctx.font = '32px Arial';
  ctx.fillStyle = 'darkblue';
  ctx.fillText('Parameters:', 20, 20);

  // Draw all parameters
  ctx.font = '18px Arial';
  ctx.fillStyle = 'black';
  
  let yPosition = 70;
  const lineHeight = 25;

  for (const [key, value] of Object.entries(params)) {
    const text = `${key}: ${value}`;
    ctx.fillText(text, 20, yPosition);
    yPosition += lineHeight;
  }

  return canvas.toBuffer('image/jpeg');
}

// Endpoint to generate image with custom text
app.get('/generate', (req, res) => {
  const params = req.query;
  
  if (Object.keys(params).length === 0) {
    return res.status(400).json({ error: 'At least one parameter is required' });
  }

  try {
    const imageBuffer = generateImage(params);
    
    // Generate unique filename with UID
    const uid = randomUUID();
    const filename = `image_${uid}.jpg`;
    
    // Write image to file
    fs.writeFileSync(filename, imageBuffer);
    
    // Send the image
    res.setHeader('Content-Type', 'image/jpeg');
    res.sendFile(filename, { root: '.' }, (err) => {
      // Delete the file after sending the response
      if (err) {
        console.error('Error sending file:', err);
      }
      
      // Clean up: delete the file
      fs.unlink(filename, (unlinkErr) => {
        if (unlinkErr) {
          console.error('Error deleting file:', unlinkErr);
        } else {
          console.log(`Deleted temporary file: ${filename}`);
        }
      });
    });
    
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate image' });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
