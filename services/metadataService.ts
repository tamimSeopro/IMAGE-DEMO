import piexif from "piexifjs";
import { SeoData } from "../types";

// Helper to encode string to UCS-2 (UTF-16 Little Endian)
// Windows XP tags (Title, Subject, Keywords, etc.) require this specific encoding
const toUCS2 = (str: string): number[] => {
  const res: number[] = [];
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    res.push(code & 0xff);
    res.push((code >> 8) & 0xff);
  }
  // Double null terminator required
  res.push(0);
  res.push(0);
  return res;
};

// Robustly get the piexif object handling potential ESM/CJS interop issues
const getPiexif = (): any => {
  if ((piexif as any).default) {
    return (piexif as any).default;
  }
  return piexif;
};

// Ensure custom tags are defined in piexif's TAGS dictionary.
const ensureTagsDefined = () => {
  const p = getPiexif();
  if (!p || !p.TAGS) {
    console.warn("piexifjs: TAGS dictionary not found. Metadata embedding may fail.");
    return; 
  }
  
  const ImageIFD = p.TAGS.ImageIFD;
  if (!ImageIFD) return;

  // Define tags if missing
  const defineTag = (id: number, name: string, type: number) => {
    if (!ImageIFD[id]) {
      ImageIFD[id] = { name, type };
    }
  };

  // 0x4701: Rating (Simple Rating, type=3/SHORT)
  defineTag(0x4701, "Rating", 3);
  // 0x9c9b: XPTitle (type=1/BYTE)
  defineTag(0x9c9b, "XPTitle", 1);
  // 0x9c9c: XPComment (type=1/BYTE)
  defineTag(0x9c9c, "XPComment", 1);
  // 0x9c9d: XPAuthor (type=1/BYTE)
  defineTag(0x9c9d, "XPAuthor", 1);
  // 0x9c9e: XPKeywords (type=1/BYTE)
  defineTag(0x9c9e, "XPKeywords", 1);
  // 0x9c9f: XPSubject (type=1/BYTE)
  defineTag(0x9c9f, "XPSubject", 1);
};

export const embedMetadata = async (base64Image: string, data: SeoData): Promise<string> => {
  // Ensure tags are defined before we try to use them
  ensureTagsDefined();
  const p = getPiexif();

  return new Promise((resolve, reject) => {
    // 1. Load image to ensure it is a JPEG (piexif only supports JPEG)
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Could not get canvas context"));
        return;
      }
      ctx.drawImage(img, 0, 0);
      
      // Export as JPEG
      const jpegDataUrl = canvas.toDataURL("image/jpeg", 0.95);
      
      try {
        // 2. Prepare Exif Data
        const zeroth: { [key: number]: any } = {};
        const exif: { [key: number]: any } = {};
        
        // Windows specific tags (XP...) using direct Hex codes to avoid undefined constant issues
        zeroth[0x9c9b] = toUCS2(data.title || "");     // XPTitle
        zeroth[0x9c9c] = toUCS2(data.comments || "");  // XPComment
        zeroth[0x9c9d] = toUCS2(data.copyright || ""); // XPAuthor
        zeroth[0x9c9e] = toUCS2(data.tags || "");      // XPKeywords
        zeroth[0x9c9f] = toUCS2(data.subject || "");   // XPSubject
        
        // Standard Copyright (Ascii)
        // 0x8298: Copyright
        if (data.copyright) {
            zeroth[0x8298] = data.copyright;
        }
        
        // Rating (0x4701)
        if (data.rating) {
            zeroth[0x4701] = Number(data.rating); // Ensure it's a number
        }

        // Construct the Exif Object
        const exifObj = { "0th": zeroth, "Exif": exif, "GPS": {}, "1st": {}, "thumbnail": null };
        
        // 3. Insert into Image
        // Use the safe reference to dump/insert
        const exifBytes = p.dump(exifObj);
        const newJpeg = p.insert(exifBytes, jpegDataUrl);
        
        resolve(newJpeg);
      } catch (e) {
        console.error("Error embedding metadata:", e);
        reject(e);
      }
    };
    img.onerror = (err) => reject(err);
    img.src = `data:image/jpeg;base64,${base64Image}`;
  });
};