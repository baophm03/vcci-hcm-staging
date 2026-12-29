import 'dotenv/config'
import { defineConfig } from "orval";
import links from "./src/links/index";

const orvalConfig = defineConfig({
  // VCCI News API
  "vcci-news": {
    output: {
      mode: "tags",
      target: "src/api/vcci-news/endpoints/index.ts",
      schemas: "src/api/vcci-news/models",
      client: "react-query",
      clean: true,
      override: {
        query: {
          useInfinite: true,
          usePrefetch: true,
          options: {
            retry: 3,
            retryDelay: 1000,
          }
        },
        mutator: {
          path: "src/api/vcci-news/mutator/custom-client.ts",
          name: "useCustomClient",
        },
      }
    },
    input: {
      target: `${links.apiEndpoint}/swagger-output.json`,
      filters: {
        tags: undefined,
      },
    },
  }
});

export default orvalConfig
