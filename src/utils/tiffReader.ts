// Utility untuk membaca dan query nilai dari GeoTIFF
import { fromUrl, fromArrayBuffer } from "geotiff";

interface TiffMetadata {
  width: number;
  height: number;
  bbox: {
    west: number;
    south: number;
    east: number;
    north: number;
  };
  classes: Record<
    number,
    {
      value: number;
      name: string;
      scientificName: string;
      color: string;
      description: string;
    }
  >;
}

export class AgamTiffReader {
  private tiff: any = null;
  private image: any = null;
  private rasterData: any = null;
  private metadata: TiffMetadata | null = null;
  private bbox: number[] = [];

  async initialize(tiffUrl: string, metadataUrl: string) {
    try {
      console.log("🔄 Loading TIFF and metadata...");

      // Load metadata
      const metadataResponse = await fetch(metadataUrl);
      this.metadata = await metadataResponse.json();

      // Load TIFF
      const response = await fetch(tiffUrl);
      const arrayBuffer = await response.arrayBuffer();
      this.tiff = await fromArrayBuffer(arrayBuffer);
      this.image = await this.tiff.getImage();

      // Get bounding box
      this.bbox = this.image.getBoundingBox();

      // Read raster data (cache it for faster queries)
      const rasters = await this.image.readRasters();
      this.rasterData = rasters[0]; // First band

      console.log("✅ TIFF loaded successfully");
      if (this.metadata) {
        console.log(
          "  Dimensions:",
          this.metadata.width,
          "x",
          this.metadata.height
        );
        console.log("  Bounding Box:", this.bbox);
        console.log("  Classes:", Object.keys(this.metadata.classes).length);
      }

      return true;
    } catch (error) {
      console.error("❌ Error loading TIFF:", error);
      throw error;
    }
  }

  // Get pixel value at geographic coordinates (longitude, latitude)
  getValueAtCoordinate(longitude: number, latitude: number): number | null {
    if (!this.image || !this.rasterData || !this.metadata) {
      console.error("TIFF not initialized");
      return null;
    }

    try {
      // Check if coordinate is within bounds
      if (
        longitude < this.bbox[0] ||
        longitude > this.bbox[2] ||
        latitude < this.bbox[1] ||
        latitude > this.bbox[3]
      ) {
        console.log("Coordinate outside TIFF bounds");
        return null;
      }

      // Convert geographic coordinates to pixel coordinates
      const width = this.metadata.width;
      const height = this.metadata.height;

      // Calculate pixel position
      const pixelX = Math.floor(
        ((longitude - this.bbox[0]) / (this.bbox[2] - this.bbox[0])) * width
      );
      const pixelY = Math.floor(
        ((this.bbox[3] - latitude) / (this.bbox[3] - this.bbox[1])) * height
      );

      // Check if pixel is within image
      if (pixelX < 0 || pixelX >= width || pixelY < 0 || pixelY >= height) {
        return null;
      }

      // Get pixel value
      const index = pixelY * width + pixelX;
      const value = this.rasterData[index];

      // Check for nodata value
      if (value === null || isNaN(value) || value === -9999) {
        return null;
      }

      return value;
    } catch (error) {
      console.error("Error getting value at coordinate:", error);
      return null;
    }
  }

  // Get tree prediction at coordinates
  getTreePrediction(longitude: number, latitude: number) {
    const value = this.getValueAtCoordinate(longitude, latitude);

    if (value === null || !this.metadata) {
      return null;
    }

    // Get class information
    const classInfo = this.metadata.classes[value];

    if (!classInfo) {
      return {
        value,
        name: `Unknown Class ${value}`,
        scientificName: "N/A",
        description: `Nilai prediksi: ${value}`,
        color: "#999999",
      };
    }

    return classInfo;
  }

  // Get all available classes
  getClasses() {
    return this.metadata?.classes || {};
  }

  // Get metadata
  getMetadata() {
    return this.metadata;
  }

  // Get bounding box
  getBoundingBox() {
    return this.bbox;
  }

  // Check if coordinate is within TIFF bounds
  isWithinBounds(longitude: number, latitude: number): boolean {
    if (this.bbox.length === 0) return false;

    return (
      longitude >= this.bbox[0] &&
      longitude <= this.bbox[2] &&
      latitude >= this.bbox[1] &&
      latitude <= this.bbox[3]
    );
  }
}

// Create singleton instance
export const agamTiffReader = new AgamTiffReader();
