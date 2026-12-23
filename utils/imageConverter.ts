
import fs from 'fs';
import path from 'path';

// Reusable method to convert image into Base64
export function convertImageToBase64(imagePath: string): string {

    // Resolve image path
    const fullImagePath = path.resolve(process.cwd(), imagePath);

    // Check whether image exists
    if (!fs.existsSync(fullImagePath)) {
        throw new Error(`Image not found: ${fullImagePath}`);
    }

    // Read image as binary data
    const imageBuffer = fs.readFileSync(fullImagePath);

    // Convert image into Base64
    return imageBuffer.toString('base64');
}
