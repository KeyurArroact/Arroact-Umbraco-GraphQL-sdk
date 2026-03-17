import { GraphQLClient } from 'graphql-request';
import { SdkConfig } from '../types/config.types';
import { createGraphQLClient } from '../client/graphqlClient';
import { PageService } from '../services/page.service';
import { PageModel } from '../models/page.model';
import { QueryOptions } from '../types/query.types';

export class HeadlessSDK {
  private client: GraphQLClient;
  private pageService: PageService;
  private rootContentId?: string;
  private static mediaBaseUrl: string = '';

  constructor(config: SdkConfig) {
    this.client = createGraphQLClient(config);
    this.pageService = new PageService(this.client);
    this.rootContentId = config.rootContentId;
    
    HeadlessSDK.mediaBaseUrl = config.mediaUrl || config.graphqlUrl.replace('/graphql', '');
    (globalThis as any).__MEDIA_BASE_URL__ = HeadlessSDK.mediaBaseUrl;
  }

  static getMediaBaseUrl(): string {
    return HeadlessSDK.mediaBaseUrl;
  }

  async getPageBySlug(slug: string): Promise<PageModel | null> {
    return this.pageService.getPageBySlug(slug);
  }

  async getContentById(id: string): Promise<PageModel | null> {
    return this.pageService.getContentById(id);
  }

  async getRoot(): Promise<PageModel | null> {
    if (!this.rootContentId) {
      return this.getPageBySlug('/');
    }
    return this.pageService.getContentById(this.rootContentId);
  }

  async getRootChildren(options?: QueryOptions): Promise<PageModel[]> {
    if (!this.rootContentId) {
      const root = await this.getPageBySlug('/');
      if (!root?.id) {
        return [];
      }
      return this.pageService.getRootChildren(root.id, options);
    }
    return this.pageService.getRootChildren(this.rootContentId, options);
  }

  async getChildrenById(id: string, options?: QueryOptions): Promise<PageModel[]> {
    return this.pageService.getRootChildren(id, options);
  }

  async getPageBySlugWithOptions(slug: string, options?: QueryOptions): Promise<{ page: PageModel | null; children: PageModel[] }> {
    return this.pageService.getPageBySlugWithOptions(slug, options);
  }

  getMediaUrl(path: string): string {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }
    const baseUrl = HeadlessSDK.mediaBaseUrl;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${baseUrl}${cleanPath}`;
  }

  static hydrate(data: any): PageModel | null {
    return PageModel.hydrate(data);
  }
}
