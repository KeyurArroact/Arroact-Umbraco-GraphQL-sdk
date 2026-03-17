export interface PropertyMetadata {
  key: string;
  dataType: string;
  value: any;
}

export class PageModel {
  id: string;
  name: string;
  slug: string;
  title: string;
  content: string;
  contentType: string;
  url: string;
  parentId?: string;
  metaTitle?: string;
  metaDescription?: string;
  publishedDate?: string;
  updatedDate?: string;
  properties: Record<string, PropertyMetadata>;
  children: PageModel[];
  [key: string]: any | undefined;

  constructor(data: {
    id: string;
    name: string;
    slug: string;
    title: string;
    content: string;
    contentType: string;
    url: string;
    parentId?: string;
    metaTitle?: string;
    metaDescription?: string;
    publishedDate?: string;
    updatedDate?: string;
    properties: Record<string, PropertyMetadata>;
    children?: PageModel[];
  }) {
    this.id = data.id;
    this.name = data.name;
    this.slug = data.slug;
    this.title = data.title;
    this.content = data.content;
    this.contentType = data.contentType;
    this.url = data.url;
    this.parentId = data.parentId;
    this.metaTitle = data.metaTitle;
    this.metaDescription = data.metaDescription;
    this.publishedDate = data.publishedDate;
    this.updatedDate = data.updatedDate;
    this.properties = data.properties;
    this.children = data.children ?? [];

    Object.keys(data.properties).forEach((key) => {
      if (!(key in this) && data.properties[key]) {
        this[key] = data.properties[key].value;
      }
    });
  }

  Value(propertyAlias: string): any {
    return this.properties[propertyAlias]?.value;
  }

  HasProperty(propertyAlias: string): boolean {
    return propertyAlias in this.properties && this.properties[propertyAlias]?.value !== undefined && this.properties[propertyAlias]?.value !== null;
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

  toJSON(): any {
    const json: any = {
      id: this.id,
      name: this.name,
      slug: this.slug,
      title: this.title,
      content: this.content,
      contentType: this.contentType,
      url: this.url,
      metaTitle: this.metaTitle,
      metaDescription: this.metaDescription,
      publishedDate: this.publishedDate,
      updatedDate: this.updatedDate,
      properties: this.properties,
    };

    Object.keys(this.properties).forEach((key) => {
      if (!(key in json) && this.properties[key]) {
        json[key] = this.properties[key].value;
      }
    });

    return json;
  }

  static hydrate(data: any): PageModel | null {
    if (!data) return null;
    
    return new PageModel({
      id: data.id,
      name: data.name,
      slug: data.slug,
      title: data.title,
      content: data.content,
      contentType: data.contentType,
      url: data.url,
      parentId: data.parentId,
      metaTitle: data.metaTitle,
      metaDescription: data.metaDescription,
      publishedDate: data.publishedDate,
      updatedDate: data.updatedDate,
      properties: data.properties || {},
    });
  }
}
