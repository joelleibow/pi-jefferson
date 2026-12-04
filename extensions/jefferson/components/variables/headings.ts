/**
 * The eight headings Jefferson's own variables gather under, each written once, for the datum files
 * to name and the reference to draw. The membership is Joel's, by datum file (R6; design D6): a
 * heading here is a string, never a list of members, so no file restates which variable carries it.
 */
export const HEADINGS = {
  model: "Model",
  context: "Context",
  messages: "Messages",
  tokensThisSession: "Tokens, this session",
  tokensLastTurn: "Tokens, last turn",
  cost: "Cost",
  workspace: "Workspace",
  status: "Status",
} as const;
