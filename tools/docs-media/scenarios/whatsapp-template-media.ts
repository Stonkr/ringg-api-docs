import type { Scenario } from "../run.ts";
import { shotNoToasts } from "../fixtures/editor-b.ts";
import { WA_ID, makeWhatsappEditorRoutes } from "../fixtures/whatsapp-agents.ts";
import { waTemplates } from "../fixtures/whatsapp.ts";

// A Utility template with a document header and a dynamic website link, so the Set up dialog shows every field kind.
const loanBrochure = {
  id: "wat_loan_brochure", name: "loan_brochure", status: "APPROVED", category: "UTILITY", language: "en", parameter_format: "NAMED", variable_count: 2, variable_names: ["customer_name", "plan_name"],
  components: [
    { type: "HEADER", format: "DOCUMENT", example: { header_handle: ["https://acme-lending.example/brochures/sample.pdf"] } },
    { type: "BODY", text: "Hi {{customer_name}}, here is the brochure for the {{plan_name}} plan you asked about. Reply here with any questions.", example: { body_text_named_params: [{ param_name: "customer_name", example: "Priya" }, { param_name: "plan_name", example: "Home Loan Plus" }] } },
    { type: "BUTTONS", buttons: [{ type: "URL", text: "Apply now", url: "https://acme-lending.example/apply/{{1}}", example: ["home-loan-plus"] }] },
  ],
  last_used_at: "2026-11-28T09:10:00Z",
};

export default {
  name: "whatsapp-template-media",
  docsPage: "documentation/build-agents/agents/whatsapp-agents/create-an-agent",
  title: "Send a different file each time",
  routes: { ...makeWhatsappEditorRoutes(), "GET /whatsapp/embedded-signup/*/templates": { templates: [loanBrochure, ...waTemplates] } },
  async run(s) {
    const p = s.page;
    const vis = (l: ReturnType<typeof p.locator>) => l.locator("visible=true").first();

    await s.goto(`/assistants/${WA_ID}`);
    await s.click(p.getByRole("button", { name: "WhatsApp Templates" }), 900);
    await s.click(p.getByRole("button", { name: "Add template" }).first(), 900);
    await s.click(p.getByRole("button", { name: "Add loan_brochure template" }), 1200);

    const setup = p.getByRole("dialog");
    await s.click(setup.getByRole("button", { name: "Parameter source type" }).first(), 500);
    await s.click(vis(p.getByRole("option", { name: "Dynamic" })), 600);
    await s.type(setup.getByRole("textbox", { name: "Header document link" }), "Brochure link from get_brochure");
    await s.type(setup.getByRole("textbox", { name: "Document file name" }), "acme-loan-brochure.pdf");
    await s.click(setup.getByRole("combobox", { name: "{{customer_name}}" }), 500);
    await s.click(vis(p.getByRole("option", { name: "customer_name" })), 300);
    await s.click(setup.getByRole("button", { name: "Parameter source type" }).nth(2), 500);
    await s.click(vis(p.getByRole("option", { name: "Dynamic" })), 600);
    await s.type(setup.getByRole("textbox", { name: "{{plan_name}}" }), "The plan the customer chose");
    await s.click(setup.getByRole("button", { name: "Parameter source type" }).last(), 500);
    await s.click(vis(p.getByRole("option", { name: "Dynamic" })), 600);
    await s.type(setup.getByRole("textbox", { name: "Apply now link ending" }), "The plan's slug, such as home-loan-plus");
    await shotNoToasts(s, "dynamic-header", setup, 0);
  },
} satisfies Scenario;
