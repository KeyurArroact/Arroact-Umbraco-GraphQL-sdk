import { GraphQLClient } from 'graphql-request';

type Environment = 'development' | 'staging' | 'production';

interface SdkConfig {
    environment: Environment;
    graphqlUrl: string;
    mediaUrl?: string;
    apiKey?: string;
    rootContentId?: string;
    enableLogging?: boolean;
    enableCache?: boolean;
}

interface PropertyMetadata {
    key: string;
    dataType: string;
    value: any;
}
declare class PageModel {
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
    });
    Value(propertyAlias: string): any;
    HasProperty(propertyAlias: string): boolean;
    getMediaUrl(propertyAlias: string): string;
    toJSON(): any;
    static hydrate(data: any): PageModel | null;
}

interface WhereInput {
    propertyKey?: string;
    propertyValue?: string;
}
interface OrderByPropertyInput {
    propertyKey?: string;
    direction?: 'ASC' | 'DESC';
}
interface QueryOptions {
    first?: number | null;
    skip?: number | null;
    where?: WhereInput | null;
    orderBy?: 'ASC' | 'DESC' | null;
    orderByProperty?: OrderByPropertyInput | null;
}

declare class HeadlessSDK {
    private client;
    private pageService;
    private rootContentId?;
    private static mediaBaseUrl;
    constructor(config: SdkConfig);
    static getMediaBaseUrl(): string;
    getPageBySlug(slug: string): Promise<PageModel | null>;
    getContentById(id: string): Promise<PageModel | null>;
    getRoot(): Promise<PageModel | null>;
    getRootChildren(options?: QueryOptions): Promise<PageModel[]>;
    getChildrenById(id: string, options?: QueryOptions): Promise<PageModel[]>;
    getPageBySlugWithOptions(slug: string, options?: QueryOptions): Promise<{
        page: PageModel | null;
        children: PageModel[];
    }>;
    getMediaUrl(path: string): string;
    static hydrate(data: any): PageModel | null;
}

declare function createGraphQLClient(config: SdkConfig): GraphQLClient;

declare class PageService {
    private client;
    constructor(client: GraphQLClient);
    getPageBySlug(slug: string): Promise<PageModel | null>;
    getContentById(id: string): Promise<PageModel | null>;
    getRootChildren(rootId: string, options?: QueryOptions): Promise<PageModel[]>;
    getPageBySlugWithOptions(slug: string, options?: QueryOptions): Promise<{
        page: PageModel | null;
        children: PageModel[];
    }>;
}

interface GraphQLProperty {
    key: string;
    value: string;
    dataType: string;
}
interface GraphQLPageData {
    id: string;
    name: string;
    contentType: string;
    url: string;
    properties: GraphQLProperty[];
    createDate?: string;
    updateDate?: string;
    parentId?: string | null;
}
declare function mapGraphQLToPageModel(data: GraphQLPageData): PageModel;

declare const GET_PAGE_BY_SLUG: string;

declare const GET_CONTENT_BY_ID: string;

declare const GET_ROOT_CHILDREN: string;
declare const GET_PAGE_BY_SLUG_WITH_OPTIONS: string;

interface BlockGridArea {
    alias: string;
    rowSpan: number;
    columnSpan: number;
    items: BlockGridItem[];
}
interface BlockGridItem {
    contentType: string;
    content: any;
    settings?: any;
    areas?: BlockGridArea[];
    rowSpan?: number;
    columnSpan?: number;
    areaGridColumns?: number;
}
interface BlockGridData {
    items?: BlockGridItem[];
    blocks?: BlockGridItem[];
}
declare class BlockGridUtils {
    static extractBlocks(blockGridData: any): BlockGridItem[];
    static getComponentName(contentType: string): string;
    static validateBlock(block: any): block is BlockGridItem;
    static parseBlockGridData(data: any): {
        blocks: BlockGridItem[];
        errors: string[];
    };
}

declare class BlockModel {
    private _content;
    private _settings;
    private _contentType;
    private _properties;
    constructor(content: any, settings?: any, contentType?: string);
    private parseProperties;
    get content(): any;
    get settings(): any;
    get contentType(): string;
    get properties(): Record<string, any>;
    Value(propertyAlias: string): any;
    Setting(propertyAlias: string): any;
    HasValue(propertyAlias: string): boolean;
    HasSetting(propertyAlias: string): boolean;
    getMediaUrl(propertyAlias: string): string;
}
declare function createBlockModel(content: any, settings?: any, contentType?: string): BlockModel & Record<string, any>;

export { type BlockGridArea, type BlockGridData, type BlockGridItem, BlockGridUtils, BlockModel, type Environment, GET_CONTENT_BY_ID, GET_PAGE_BY_SLUG, GET_PAGE_BY_SLUG_WITH_OPTIONS, GET_ROOT_CHILDREN, HeadlessSDK, type OrderByPropertyInput, PageModel, PageService, type PropertyMetadata, type QueryOptions, type SdkConfig, type WhereInput, createBlockModel, createGraphQLClient, mapGraphQLToPageModel };
