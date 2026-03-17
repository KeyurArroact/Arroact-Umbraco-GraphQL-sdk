import { gql } from 'graphql-request';

export const GET_CONTENT_BY_ID = gql`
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
