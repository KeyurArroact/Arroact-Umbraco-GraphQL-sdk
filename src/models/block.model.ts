export class BlockModel {
  private _content: any;
  private _settings: any;
  private _contentType: string;
  private _properties: Record<string, any>;

  constructor(content: any, settings?: any, contentType?: string) {
    this._content = content || {};
    this._settings = settings || {};
    this._contentType = contentType || '';
    this._properties = this.parseProperties(content);
  }

  private parseProperties(content: any): Record<string, any> {
    const props: Record<string, any> = {};
    
    // Handle Umbraco BlockGrid structure with properties as an array: [{ key, value }]
    if (content && Array.isArray(content.properties)) {
      content.properties.forEach((prop: any) => {
        if (prop.key) {
          props[prop.key] = prop.value;
        }
      });
    }
    // Handle properties as a plain key-value object: { headline: "..." }
    else if (content && content.properties && typeof content.properties === 'object' && !Array.isArray(content.properties)) {
      Object.keys(content.properties).forEach(key => {
        props[key] = content.properties[key];
      });
    }
    // Handle direct properties on content object itself
    else if (content && typeof content === 'object') {
      Object.keys(content).forEach(key => {
        if (key !== 'contentType' && key !== 'id' && key !== 'properties') {
          props[key] = content[key];
        }
      });
    }
    
    return props;
  }

  get content(): any {
    return this._content;
  }

  get settings(): any {
    return this._settings;
  }

  get contentType(): string {
    return this._contentType;
  }

  get properties(): Record<string, any> {
    return this._properties;
  }

  Value(propertyAlias: string): any {
    if (this._properties && propertyAlias in this._properties) {
      return this._properties[propertyAlias];
    }
    return null;
  }

  Setting(propertyAlias: string): any {
    if (this._settings && propertyAlias in this._settings) {
      return this._settings[propertyAlias];
    }
    return null;
  }

  HasValue(propertyAlias: string): boolean {
    return this._properties && propertyAlias in this._properties && this._properties[propertyAlias] != null;
  }

  HasSetting(propertyAlias: string): boolean {
    return this._settings && propertyAlias in this._settings && this._settings[propertyAlias] != null;
  }

  getMediaUrl(propertyAlias: string): string {
    const value = this.Value(propertyAlias);
    if (!value) return '';
    
    if (typeof value === 'string') {
      if (value.startsWith('http://') || value.startsWith('https://')) {
        return value;
      }
      const mediaBaseUrl = (globalThis as any).__MEDIA_BASE_URL__ || '';
      const cleanPath = value.startsWith('/') ? value : `/${value}`;
      return `${mediaBaseUrl}${cleanPath}`;
    }
    
    return '';
  }
}

export function createBlockModel(content: any, settings?: any, contentType?: string): BlockModel & Record<string, any> {
  const model = new BlockModel(content, settings, contentType);
  
  const proxy = new Proxy(model, {
    get(target: BlockModel, prop: string | symbol) {
      if (typeof prop === 'symbol') {
        return (target as any)[prop];
      }

      // Check if it's a method or property of BlockModel itself
      if (prop in target) {
        return (target as any)[prop];
      }

      // Check parsed properties (from properties array)
      if (target.properties && prop in target.properties) {
        return target.properties[prop];
      }

      // Fallback to direct content access
      if (target.content && prop in target.content) {
        return target.content[prop];
      }

      return undefined;
    },
    
    has(target: BlockModel, prop: string | symbol) {
      if (typeof prop === 'symbol') {
        return prop in target;
      }
      return prop in target || 
             (target.properties && prop in target.properties) ||
             (target.content && prop in target.content);
    }
  });

  return proxy as BlockModel & Record<string, any>;
}
