import { gql } from 'graphql-request';

export const GET_ROOT_CHILDREN = gql`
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

export const GET_PAGE_BY_SLUG_WITH_OPTIONS = gql`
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
