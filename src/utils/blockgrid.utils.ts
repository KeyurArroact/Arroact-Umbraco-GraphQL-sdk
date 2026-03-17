export interface BlockGridArea {
  alias: string;
  rowSpan: number;
  columnSpan: number;
  items: BlockGridItem[];
}

export interface BlockGridItem {
  contentType: string;
  content: any;
  settings?: any;
  areas?: BlockGridArea[];
  rowSpan?: number;
  columnSpan?: number;
  areaGridColumns?: number;
}

export interface BlockGridData {
  items?: BlockGridItem[];
  blocks?: BlockGridItem[];
}

export class BlockGridUtils {
  static extractBlocks(blockGridData: any): BlockGridItem[] {
    if (!blockGridData) {
      return [];
    }

    if (Array.isArray(blockGridData)) {
      return blockGridData;
    }

    if (typeof blockGridData === 'object') {
      // Handle Umbraco BlockGrid structure: items[].content with optional areas
      if (blockGridData.items && Array.isArray(blockGridData.items)) {
        const allBlocks: BlockGridItem[] = [];

        blockGridData.items.forEach((item: any) => {
          // Check if content is an array of blocks
          if (item.content && Array.isArray(item.content)) {
            allBlocks.push(...item.content);
          }
          // Check if content is a single block object — preserve the full item (areas, rowSpan, etc.)
          else if (item.content && typeof item.content === 'object' && !Array.isArray(item.content)) {
            allBlocks.push({
              contentType: item.content.contentType,
              content: item.content,
              settings: item.settings ?? null,
              areas: Array.isArray(item.areas) ? item.areas.map((area: any) => ({
                alias: area.alias,
                rowSpan: area.rowSpan,
                columnSpan: area.columnSpan,
                items: Array.isArray(area.items) ? area.items.map((areaItem: any) => ({
                  contentType: areaItem.content?.contentType ?? '',
                  content: areaItem.content,
                  settings: areaItem.settings ?? null,
                  areas: Array.isArray(areaItem.areas) ? areaItem.areas : [],
                  rowSpan: areaItem.rowSpan,
                  columnSpan: areaItem.columnSpan,
                  areaGridColumns: areaItem.areaGridColumns,
                })) : [],
              })) : [],
              rowSpan: item.rowSpan,
              columnSpan: item.columnSpan,
              areaGridColumns: item.areaGridColumns,
            });
          }
          // Check if item itself is a block (has contentType)
          else if (item.contentType) {
            allBlocks.push(item);
          }
        });

        if (allBlocks.length > 0) {
          return allBlocks;
        }
        // Fallback to items directly if no nested content
        return blockGridData.items;
      }

      if (blockGridData.blocks && Array.isArray(blockGridData.blocks)) {
        return blockGridData.blocks;
      }
    }

    return [];
  }

  static getComponentName(contentType: string): string {
    return contentType
      .split(/(?=[A-Z])/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join('');
  }

  static validateBlock(block: any): block is BlockGridItem {
    return (
      block &&
      typeof block === 'object' &&
      'contentType' in block &&
      typeof block.contentType === 'string' &&
      block.contentType.length > 0
    );
  }

  static parseBlockGridData(data: any): {
    blocks: BlockGridItem[];
    errors: string[];
  } {
    const blocks = this.extractBlocks(data);
    const errors: string[] = [];
    const validBlocks: BlockGridItem[] = [];

    blocks.forEach((block, index) => {
      if (this.validateBlock(block)) {
        validBlocks.push(block);
      } else {
        errors.push(`Block at index ${index} is invalid or missing contentType`);
      }
    });

    return { blocks: validBlocks, errors };
  }
}
