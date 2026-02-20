
import { GoogleGenAI } from "@google/genai";
import { BackgroundType } from "./types";

const getBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const generateFlatlayImage = async (
  file: File,
  background: BackgroundType,
  onStatusChange: (status: string) => void
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  
  onStatusChange("Đang chuẩn bị hình ảnh...");
  const base64Data = await getBase64(file);
  
const backgroundPrompt =
  background === BackgroundType.GRAY_WOOD
    ? "a light gray wood floor with subtle natural grain, clean modern apartment interior"
    : "a light gray fluffy rug with soft long fibers, slightly larger than the clothing, placed on a modern apartment floor, the rug does not cover the entire floor and visible floor edges remain";

const prompt = `
ACT AS a professional lifestyle fashion photographer shooting real apartment flatlay photos.

TASK:
Transform the attached clothing product image into a cozy, modern lifestyle flatlay photo.

CRITICAL REQUIREMENTS:
1. KEEP 100% original shape, design, color, fabric texture, prints, and logos of the product. NO distortion or redesign.
2. BACKGROUND:
   - Place the product on ${backgroundPrompt}.
   - The setting must feel like a real modern apartment, NOT a studio.
3. ENVIRONMENT:
   - White sheer curtains partially opened, not fully closed.
   - A glass window visible behind the curtain.
   - Curtains placed on one side of the frame only.
4. LIGHTING:
   - Soft natural daylight coming through the window.
   - Bright, airy, calm lighting.
   - Very soft shadows, no dramatic contrast.
5. PROPS (OPTIONAL BUT RECOMMENDED):
   - Add 1 or 2 minimal lifestyle props near the edge of the frame:
     - a silver MacBook,
     - OR a simple baseball cap,
     - OR wireless earbuds.
   - Props must be subtle, not covering the product, not stealing attention.
6. ANGLE:
   - Perfect top-down flatlay (camera directly above).
7. STYLE:
   - Minimalist, cozy, TikTok-friendly lifestyle.
   - Looks like a real phone photo taken at home.
   - NOT editorial, NOT studio, NOT catalog.
8. COMPOSITION:
   - Product placed neatly and naturally by hand.
   - Centered and balanced.
   - Occupies around 65–75% of the vertical frame.
   - Leave comfortable negative space for a clean look.
9. ASPECT RATIO:
   - 9:16 vertical.
10. REALISM RULES:
    - Natural fabric folds allowed.
    - No artificial perfection.
    - NO CGI, NO 3D render, NO fake lighting.
11. FORBIDDEN:
    - No watermark
    - No AI logos
    - No floating objects
    - No studio backdrops

The final image should feel calm, clean, and premium — like a casual lifestyle product photo taken near a window in a quiet modern apartment.
`;

  onStatusChange("AI đang phân tích và tạo ảnh (có thể mất 15-30 giây)...");

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: file.type,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "9:16"
        }
      }
    });

    let resultImageUrl: string | null = null;
    
    // Look through parts to find the image
    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
      for (const part of candidates[0].content.parts) {
        if (part.inlineData) {
          resultImageUrl = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    if (!resultImageUrl) {
      throw new Error("Không tìm thấy hình ảnh trong phản hồi của AI.");
    }

    return resultImageUrl;
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Đã xảy ra lỗi khi tạo ảnh.");
  }
};
