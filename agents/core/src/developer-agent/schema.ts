export const DeveloperSchema = {
  type: "object",
  properties: {
    files_changed: {
      type: "array",
      items: { type: "string" }
    },
    branch_name: { type: "string" },
    commit_hash: { type: "string" }
  },
  required: ["files_changed", "branch_name", "commit_hash"]
};
