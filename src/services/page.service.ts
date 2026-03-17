import { GraphQLClient } from 'graphql-request';
import { GET_PAGE_BY_SLUG } from '../queries/page.query';
import { GET_CONTENT_BY_ID } from '../queries/content.query';
import { GET_ROOT_CHILDREN, GET_PAGE_BY_SLUG_WITH_OPTIONS } from '../queries/children.query';
import { mapGraphQLToPageModel } from '../mappers/page.mapper';
import { PageModel } from '../models/page.model';
import { QueryOptions } from '../types/query.types';

export class PageService {
  constructor(private client: GraphQLClient) {}

  async getPageBySlug(slug: string): Promise<PageModel | null> {
    const url = slug.startsWith('/') ? slug : `/${slug}`;
    const response = await this.client.request<{
      contentByUrl: {
        id: string;
        name: string;
        contentType: string;
        url: string;
        properties: Array<{ key: string; value: string; dataType: string }>;
        createDate?: string;
        updateDate?: string;
        parentId?: string | null;
      };
    }>(GET_PAGE_BY_SLUG, { url });

    if (!response.contentByUrl) {
      return null;
    }

    return mapGraphQLToPageModel(response.contentByUrl);
  }

  async getContentById(id: string): Promise<PageModel | null> {
    const response = await this.client.request<{
      contentById: {
        id: string;
        name: string;
        contentType: string;
        url: string;
        properties: Array<{ key: string; value: string; dataType: string }>;
        createDate?: string;
        updateDate?: string;
        parentId?: string | null;
      };
    }>(GET_CONTENT_BY_ID, { id });

    if (!response.contentById) {
      return null;
    }

    return mapGraphQLToPageModel(response.contentById);
  }

  async getRootChildren(rootId: string, options?: QueryOptions): Promise<PageModel[]> {
    const variables: any = { id: rootId };
    
    if (options?.first !== undefined) variables.first = options.first;
    if (options?.skip !== undefined) variables.skip = options.skip;
    if (options?.where !== undefined) variables.where = options.where;
    if (options?.orderBy !== undefined) {
      variables.orderBy = [{ direction: options.orderBy }];
    }
    if (options?.orderByProperty !== undefined) variables.orderByProperty = options.orderByProperty;

    const response = await this.client.request<{
      contentById: {
        children: {
          items: Array<{
            id: string;
            name: string;
            contentType: string;
            url: string;
            properties: Array<{ key: string; value: string; dataType: string }>;
            createDate?: string;
            updateDate?: string;
            parentId?: string | null;
          }>;
        };
      };
    }>(GET_ROOT_CHILDREN, variables);

    if (!response.contentById?.children?.items) {
      return [];
    }

    return response.contentById.children.items.map(mapGraphQLToPageModel);
  }

  async getPageBySlugWithOptions(slug: string, options?: QueryOptions): Promise<{ page: PageModel | null; children: PageModel[] }> {
    const url = slug.startsWith('/') ? slug : `/${slug}`;
    const variables: any = { url };
    
    if (options?.first !== undefined) variables.first = options.first;
    if (options?.skip !== undefined) variables.skip = options.skip;
    if (options?.where !== undefined) variables.where = options.where;
    if (options?.orderBy !== undefined) {
      variables.orderBy = [{ direction: options.orderBy }];
    }
    if (options?.orderByProperty !== undefined) variables.orderByProperty = options.orderByProperty;

    const response = await this.client.request<{
      contentByUrl: {
        id: string;
        name: string;
        contentType: string;
        url: string;
        properties: Array<{ key: string; value: string; dataType: string }>;
        createDate?: string;
        updateDate?: string;
        parentId?: string | null;
        children?: {
          items: Array<{
            id: string;
            name: string;
            contentType: string;
            url: string;
            properties: Array<{ key: string; value: string; dataType: string }>;
            createDate?: string;
            updateDate?: string;
            parentId?: string | null;
          }>;
        };
      };
    }>(GET_PAGE_BY_SLUG_WITH_OPTIONS, variables);

    if (!response.contentByUrl) {
      return { page: null, children: [] };
    }

    const page = mapGraphQLToPageModel(response.contentByUrl);
    const children = response.contentByUrl.children?.items?.map(mapGraphQLToPageModel) || [];

    return { page, children };
  }
}
