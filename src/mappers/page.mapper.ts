import { PageModel, PropertyMetadata } from '../models/page.model';

const MULTI_NODE_TREE_PICKER = 'Umbraco.MultiNodeTreePicker';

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

function parseMultiNodeTreePickerValue(raw: string | any[] | null | undefined): PageModel[] {
  if (!raw) return [];
  try {
    const parsed = Array.isArray(raw) ? raw : JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item: any) => {
      const itemProperties: Record<string, PropertyMetadata> = {};
      const props = item.properties;
      if (props && typeof props === 'object') {
        if (Array.isArray(props)) {
          props.forEach((p: any) => {
            itemProperties[p.key] = { key: p.key, dataType: p.dataType ?? '', value: p.value };
          });
        } else {
          Object.keys(props).forEach((k) => {
            const v = props[k];
            itemProperties[k] = { key: k, dataType: '', value: typeof v === 'object' && v !== null && 'value' in v ? v.value : v };
          });
        }
      }
      const url = item.url ?? item.route?.path ?? '';
      return new PageModel({
        id: item.id ?? '',
        name: item.name ?? '',
        slug: url ? (url.split('/').filter(Boolean).pop() ?? '') : '',
        title: item.name ?? '',
        content: item.content ?? '',
        contentType: item.contentType ?? '',
        url,
        metaTitle: item.metaTitle,
        metaDescription: item.metaDescription,
        publishedDate: item.createDate,
        updatedDate: item.updateDate,
        properties: itemProperties,
      });
    });
  } catch {
    return [];
  }
}

export function mapGraphQLToPageModel(data: GraphQLPageData): PageModel {
  const getPropertyValue = (key: string): string | undefined => {
    const property = data.properties.find((prop) => prop.key === key);
    return property?.value;
  };

  const propertiesMap: Record<string, PropertyMetadata> = {};
  data.properties.forEach((prop) => {
    const value: any =
      prop.dataType === MULTI_NODE_TREE_PICKER
        ? parseMultiNodeTreePickerValue(prop.value)
        : prop.value;
    propertiesMap[prop.key] = {
      key: prop.key,
      dataType: prop.dataType,
      value,
    };
  });

  const slug = data.url.split('/').filter(Boolean).pop() || '';

  return new PageModel({
    id: data.id,
    name: data.name,
    slug,
    title: data.name,
    content: getPropertyValue('content') || '',
    contentType: data.contentType,
    url: data.url,
    parentId: data.parentId ?? undefined,
    metaTitle: getPropertyValue('metaTitle'),
    metaDescription: getPropertyValue('metaDescription'),
    publishedDate: data.createDate,
    updatedDate: data.updateDate,
    properties: propertiesMap,
  });
}
