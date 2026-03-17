import { gql } from 'graphql-request';

export const GET_PAGE_BY_SLUG = gql`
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
