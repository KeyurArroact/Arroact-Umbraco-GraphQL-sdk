'use strict';

var graphqlRequest = require('graphql-request');

var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
function createGraphQLClient(config) {
  const headers = {
    "Content-Type": "application/json"
  };
  if (config.apiKey) {
    headers["Authorization"] = `Bearer ${config.apiKey}`;
  }
  const clientOptions = {
    headers
  };
  if (config.environment === "development" && config.graphqlUrl.includes("localhost")) {
    if (typeof window === "undefined") {
      try {
        const https = __require("https");
        const agent = new https.Agent({
          rejectUnauthorized: false
        });
        clientOptions.fetch = (url, init) => {
          return fetch(url, { ...init, agent });
        };
      } catch (error) {
      }
    }
  }
  const client = new graphqlRequest.GraphQLClient(config.graphqlUrl, clientOptions);
  return client;
}
var GET_PAGE_BY_SLUG = graphqlRequest.gql`
  query GetPageBySlug($url: String!) {
    contentByUrl(url: $url) {
      id
      name
      contentType
      url
      properties {
        key
        value
        dataType
      }
      createDate
      updateDate
      parentId
    }
  }
`;
var GET_CONTENT_BY_ID = graphqlRequest.gql`
  query GetContentById($id: UUID!) {
    contentById(id: $id) {
      id
      name
      contentType
      url
      properties {
        key
        value
        dataType
      }
      createDate
      updateDate
      parentId
    }
  }
`;
var GET_ROOT_CHILDREN = graphqlRequest.gql`
  query GetRootChildren(
    $id: UUID!
    $first: Int
    $skip: Int
    $where: ContentNodeFilterInput
    $orderBy: [ContentNodeSortInput]
    $orderByProperty: PropertySortInput
  ) {
    contentById(id: $id) {
      children(
        first: $first
        skip: $skip
        where: $where
        orderBy: $orderBy
        orderByProperty: $orderByProperty
      ) {
        items {
          id
          name
          contentType
          url
          properties {
            key
            value
            dataType
          }
          createDate
          updateDate
          parentId
        }
      }
    }
  }
`;
var GET_PAGE_BY_SLUG_WITH_OPTIONS = graphqlRequest.gql`
  query GetPageBySlugWithOptions(
    $url: String!
    $first: Int
    $skip: Int
    $where: ContentNodeFilterInput
    $orderBy: [ContentNodeSortInput]
    $orderByProperty: PropertySortInput
  ) {
    contentByUrl(url: $url) {
      id
      name
      contentType
      url
      properties {
        key
        value
        dataType
      }
      createDate
      updateDate
      parentId
      children(
        first: $first
        skip: $skip
        where: $where
        orderBy: $orderBy
        orderByProperty: $orderByProperty
      ) {
        items {
          id
          name
          contentType
          url
          properties {
            key
            value
            dataType
          }
          createDate
          updateDate
          parentId
        }
      }
    }
  }
`;

// src/models/page.model.ts
var PageModel = class _PageModel {
  constructor(data) {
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
  Value(propertyAlias) {
    return this.properties[propertyAlias]?.value;
  }
  HasProperty(propertyAlias) {
    return propertyAlias in this.properties && this.properties[propertyAlias]?.value !== void 0 && this.properties[propertyAlias]?.value !== null;
  }
  getMediaUrl(propertyAlias) {
    const value = this.Value(propertyAlias);
    if (!value) return "";
    if (typeof value === "string") {
      if (value.startsWith("http://") || value.startsWith("https://")) {
        return value;
      }
      const mediaBaseUrl = globalThis.__MEDIA_BASE_URL__ || "";
      const cleanPath = value.startsWith("/") ? value : `/${value}`;
      return `${mediaBaseUrl}${cleanPath}`;
    }
    return "";
  }
  toJSON() {
    const json = {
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
      properties: this.properties
    };
    Object.keys(this.properties).forEach((key) => {
      if (!(key in json) && this.properties[key]) {
        json[key] = this.properties[key].value;
      }
    });
    return json;
  }
  static hydrate(data) {
    if (!data) return null;
    return new _PageModel({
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
      properties: data.properties || {}
    });
  }
};

// src/mappers/page.mapper.ts
var MULTI_NODE_TREE_PICKER = "Umbraco.MultiNodeTreePicker";
function parseMultiNodeTreePickerValue(raw) {
  if (!raw) return [];
  try {
    const parsed = Array.isArray(raw) ? raw : JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => {
      const itemProperties = {};
      const props = item.properties;
      if (props && typeof props === "object") {
        if (Array.isArray(props)) {
          props.forEach((p) => {
            itemProperties[p.key] = { key: p.key, dataType: p.dataType ?? "", value: p.value };
          });
        } else {
          Object.keys(props).forEach((k) => {
            const v = props[k];
            itemProperties[k] = { key: k, dataType: "", value: typeof v === "object" && v !== null && "value" in v ? v.value : v };
          });
        }
      }
      const url = item.url ?? item.route?.path ?? "";
      return new PageModel({
        id: item.id ?? "",
        name: item.name ?? "",
        slug: url ? url.split("/").filter(Boolean).pop() ?? "" : "",
        title: item.name ?? "",
        content: item.content ?? "",
        contentType: item.contentType ?? "",
        url,
        metaTitle: item.metaTitle,
        metaDescription: item.metaDescription,
        publishedDate: item.createDate,
        updatedDate: item.updateDate,
        properties: itemProperties
      });
    });
  } catch {
    return [];
  }
}
function mapGraphQLToPageModel(data) {
  const getPropertyValue = (key) => {
    const property = data.properties.find((prop) => prop.key === key);
    return property?.value;
  };
  const propertiesMap = {};
  data.properties.forEach((prop) => {
    const value = prop.dataType === MULTI_NODE_TREE_PICKER ? parseMultiNodeTreePickerValue(prop.value) : prop.value;
    propertiesMap[prop.key] = {
      key: prop.key,
      dataType: prop.dataType,
      value
    };
  });
  const slug = data.url.split("/").filter(Boolean).pop() || "";
  return new PageModel({
    id: data.id,
    name: data.name,
    slug,
    title: data.name,
    content: getPropertyValue("content") || "",
    contentType: data.contentType,
    url: data.url,
    parentId: data.parentId ?? void 0,
    metaTitle: getPropertyValue("metaTitle"),
    metaDescription: getPropertyValue("metaDescription"),
    publishedDate: data.createDate,
    updatedDate: data.updateDate,
    properties: propertiesMap
  });
}

// src/services/page.service.ts
var PageService = class {
  constructor(client) {
    this.client = client;
  }
  async getPageBySlug(slug) {
    const url = slug.startsWith("/") ? slug : `/${slug}`;
    const response = await this.client.request(GET_PAGE_BY_SLUG, { url });
    if (!response.contentByUrl) {
      return null;
    }
    return mapGraphQLToPageModel(response.contentByUrl);
  }
  async getContentById(id) {
    const response = await this.client.request(GET_CONTENT_BY_ID, { id });
    if (!response.contentById) {
      return null;
    }
    return mapGraphQLToPageModel(response.contentById);
  }
  async getRootChildren(rootId, options) {
    const variables = { id: rootId };
    if (options?.first !== void 0) variables.first = options.first;
    if (options?.skip !== void 0) variables.skip = options.skip;
    if (options?.where !== void 0) variables.where = options.where;
    if (options?.orderBy !== void 0) {
      variables.orderBy = [{ direction: options.orderBy }];
    }
    if (options?.orderByProperty !== void 0) variables.orderByProperty = options.orderByProperty;
    const response = await this.client.request(GET_ROOT_CHILDREN, variables);
    if (!response.contentById?.children?.items) {
      return [];
    }
    return response.contentById.children.items.map(mapGraphQLToPageModel);
  }
  async getPageBySlugWithOptions(slug, options) {
    const url = slug.startsWith("/") ? slug : `/${slug}`;
    const variables = { url };
    if (options?.first !== void 0) variables.first = options.first;
    if (options?.skip !== void 0) variables.skip = options.skip;
    if (options?.where !== void 0) variables.where = options.where;
    if (options?.orderBy !== void 0) {
      variables.orderBy = [{ direction: options.orderBy }];
    }
    if (options?.orderByProperty !== void 0) variables.orderByProperty = options.orderByProperty;
    const response = await this.client.request(GET_PAGE_BY_SLUG_WITH_OPTIONS, variables);
    if (!response.contentByUrl) {
      return { page: null, children: [] };
    }
    const page = mapGraphQLToPageModel(response.contentByUrl);
    const children = response.contentByUrl.children?.items?.map(mapGraphQLToPageModel) || [];
    return { page, children };
  }
};

// src/core/HeadlessSDK.ts
var _HeadlessSDK = class _HeadlessSDK {
  constructor(config) {
    this.client = createGraphQLClient(config);
    this.pageService = new PageService(this.client);
    this.rootContentId = config.rootContentId;
    _HeadlessSDK.mediaBaseUrl = config.mediaUrl || config.graphqlUrl.replace("/graphql", "");
    globalThis.__MEDIA_BASE_URL__ = _HeadlessSDK.mediaBaseUrl;
  }
  static getMediaBaseUrl() {
    return _HeadlessSDK.mediaBaseUrl;
  }
  async getPageBySlug(slug) {
    return this.pageService.getPageBySlug(slug);
  }
  async getContentById(id) {
    return this.pageService.getContentById(id);
  }
  async getRoot() {
    if (!this.rootContentId) {
      return this.getPageBySlug("/");
    }
    return this.pageService.getContentById(this.rootContentId);
  }
  async getRootChildren(options) {
    if (!this.rootContentId) {
      const root = await this.getPageBySlug("/");
      if (!root?.id) {
        return [];
      }
      return this.pageService.getRootChildren(root.id, options);
    }
    return this.pageService.getRootChildren(this.rootContentId, options);
  }
  async getChildrenById(id, options) {
    return this.pageService.getRootChildren(id, options);
  }
  async getPageBySlugWithOptions(slug, options) {
    return this.pageService.getPageBySlugWithOptions(slug, options);
  }
  getMediaUrl(path) {
    if (!path) return "";
    if (path.startsWith("http://") || path.startsWith("https://")) {
      return path;
    }
    const baseUrl = _HeadlessSDK.mediaBaseUrl;
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    return `${baseUrl}${cleanPath}`;
  }
  static hydrate(data) {
    return PageModel.hydrate(data);
  }
};
_HeadlessSDK.mediaBaseUrl = "";
var HeadlessSDK = _HeadlessSDK;

// src/utils/blockgrid.utils.ts
var BlockGridUtils = class {
  static extractBlocks(blockGridData) {
    if (!blockGridData) {
      return [];
    }
    if (Array.isArray(blockGridData)) {
      return blockGridData;
    }
    if (typeof blockGridData === "object") {
      if (blockGridData.items && Array.isArray(blockGridData.items)) {
        const allBlocks = [];
        blockGridData.items.forEach((item) => {
          if (item.content && Array.isArray(item.content)) {
            allBlocks.push(...item.content);
          } else if (item.content && typeof item.content === "object" && !Array.isArray(item.content)) {
            allBlocks.push({
              contentType: item.content.contentType,
              content: item.content,
              settings: item.settings ?? null,
              areas: Array.isArray(item.areas) ? item.areas.map((area) => ({
                alias: area.alias,
                rowSpan: area.rowSpan,
                columnSpan: area.columnSpan,
                items: Array.isArray(area.items) ? area.items.map((areaItem) => ({
                  contentType: areaItem.content?.contentType ?? "",
                  content: areaItem.content,
                  settings: areaItem.settings ?? null,
                  areas: Array.isArray(areaItem.areas) ? areaItem.areas : [],
                  rowSpan: areaItem.rowSpan,
                  columnSpan: areaItem.columnSpan,
                  areaGridColumns: areaItem.areaGridColumns
                })) : []
              })) : [],
              rowSpan: item.rowSpan,
              columnSpan: item.columnSpan,
              areaGridColumns: item.areaGridColumns
            });
          } else if (item.contentType) {
            allBlocks.push(item);
          }
        });
        if (allBlocks.length > 0) {
          return allBlocks;
        }
        return blockGridData.items;
      }
      if (blockGridData.blocks && Array.isArray(blockGridData.blocks)) {
        return blockGridData.blocks;
      }
    }
    return [];
  }
  static getComponentName(contentType) {
    return contentType.split(/(?=[A-Z])/).map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join("");
  }
  static validateBlock(block) {
    return block && typeof block === "object" && "contentType" in block && typeof block.contentType === "string" && block.contentType.length > 0;
  }
  static parseBlockGridData(data) {
    const blocks = this.extractBlocks(data);
    const errors = [];
    const validBlocks = [];
    blocks.forEach((block, index) => {
      if (this.validateBlock(block)) {
        validBlocks.push(block);
      } else {
        errors.push(`Block at index ${index} is invalid or missing contentType`);
      }
    });
    return { blocks: validBlocks, errors };
  }
};

// src/models/block.model.ts
var BlockModel = class {
  constructor(content, settings, contentType) {
    this._content = content || {};
    this._settings = settings || {};
    this._contentType = contentType || "";
    this._properties = this.parseProperties(content);
  }
  parseProperties(content) {
    const props = {};
    if (content && Array.isArray(content.properties)) {
      content.properties.forEach((prop) => {
        if (prop.key) {
          props[prop.key] = prop.value;
        }
      });
    } else if (content && content.properties && typeof content.properties === "object" && !Array.isArray(content.properties)) {
      Object.keys(content.properties).forEach((key) => {
        props[key] = content.properties[key];
      });
    } else if (content && typeof content === "object") {
      Object.keys(content).forEach((key) => {
        if (key !== "contentType" && key !== "id" && key !== "properties") {
          props[key] = content[key];
        }
      });
    }
    return props;
  }
  get content() {
    return this._content;
  }
  get settings() {
    return this._settings;
  }
  get contentType() {
    return this._contentType;
  }
  get properties() {
    return this._properties;
  }
  Value(propertyAlias) {
    if (this._properties && propertyAlias in this._properties) {
      return this._properties[propertyAlias];
    }
    return null;
  }
  Setting(propertyAlias) {
    if (this._settings && propertyAlias in this._settings) {
      return this._settings[propertyAlias];
    }
    return null;
  }
  HasValue(propertyAlias) {
    return this._properties && propertyAlias in this._properties && this._properties[propertyAlias] != null;
  }
  HasSetting(propertyAlias) {
    return this._settings && propertyAlias in this._settings && this._settings[propertyAlias] != null;
  }
  getMediaUrl(propertyAlias) {
    const value = this.Value(propertyAlias);
    if (!value) return "";
    if (typeof value === "string") {
      if (value.startsWith("http://") || value.startsWith("https://")) {
        return value;
      }
      const mediaBaseUrl = globalThis.__MEDIA_BASE_URL__ || "";
      const cleanPath = value.startsWith("/") ? value : `/${value}`;
      return `${mediaBaseUrl}${cleanPath}`;
    }
    return "";
  }
};
function createBlockModel(content, settings, contentType) {
  const model = new BlockModel(content, settings, contentType);
  const proxy = new Proxy(model, {
    get(target, prop) {
      if (typeof prop === "symbol") {
        return target[prop];
      }
      if (prop in target) {
        return target[prop];
      }
      if (target.properties && prop in target.properties) {
        return target.properties[prop];
      }
      if (target.content && prop in target.content) {
        return target.content[prop];
      }
      return void 0;
    },
    has(target, prop) {
      if (typeof prop === "symbol") {
        return prop in target;
      }
      return prop in target || target.properties && prop in target.properties || target.content && prop in target.content;
    }
  });
  return proxy;
}

exports.BlockGridUtils = BlockGridUtils;
exports.BlockModel = BlockModel;
exports.GET_CONTENT_BY_ID = GET_CONTENT_BY_ID;
exports.GET_PAGE_BY_SLUG = GET_PAGE_BY_SLUG;
exports.GET_PAGE_BY_SLUG_WITH_OPTIONS = GET_PAGE_BY_SLUG_WITH_OPTIONS;
exports.GET_ROOT_CHILDREN = GET_ROOT_CHILDREN;
exports.HeadlessSDK = HeadlessSDK;
exports.PageModel = PageModel;
exports.PageService = PageService;
exports.createBlockModel = createBlockModel;
exports.createGraphQLClient = createGraphQLClient;
exports.mapGraphQLToPageModel = mapGraphQLToPageModel;
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map