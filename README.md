# Lookgrain fashion shoot preflight

**Which product views are missing before the next shoot?** Run a list of styles through a local check and get one CSV row per requested view. It works with n8n or a coding agent. The free check needs no credentials, paid calls or image uploads.

A bag can have a clean front and a perfect hardware close-up yet still be missing the shot that proves strap length. This check puts the worn view on hold and lets the producer review the other two.

[Open the example output](examples/shot-list.csv) · [Download the n8n workflow](n8n/fashion-shot-list.json) · [Read the agent instructions](skills/lookgrain-shoot-preflight/SKILL.md)

## Try it in a browser

[Download the offline exercise](https://github.com/founderphantom/lookgrain-shoot-preflight/raw/refs/heads/main/Before-generating.html) and open the saved HTML file in a browser. No installation is required. Start with two decisions, then check the four examples or paste up to 250 product rows from a spreadsheet. Product photos stay off the page. External links open online.

## Try the four-product example

| Product | Evidence supplied | Decision |
|---|---|---|
| Ink bag | Front and hardware | Request a worn photo for scale |
| Oat sweater | Front and stitching | Review both shots |
| Graphic crewneck | Front and print detail | Request a back photo before the reverse shot |
| Clay shoe | Side, detail, worn and sole | Source a separate study for the tread |

The sample produces 12 rows. Nine are available for review, two need approved product photos and one needs a reference. No row starts a generation.

### Use n8n

1. Save [the workflow JSON](n8n/fashion-shot-list.json). In a blank workflow, use the file import option (**Import from File** or **Import JSON**, depending on the version). Run the manual trigger with the sample data.
2. Open **Check each requested view** to inspect the rows. Download the CSV from **Download shot list**.
3. Replace the examples in **Edit product rows** or connect a product table directly to the Code node. Supply one item per style and colour. Test a small batch before adding it to an existing process.

The workflow contains no credentials, webhook, schedule, remote request or publishing step. Your n8n host can retain execution data according to its settings. Use short product codes and view names only.

### Use an agent

From the downloaded repository, install the [skill](skills/lookgrain-shoot-preflight/SKILL.md) in a compatible client. With the Skills CLI, run the following in the repository root and select the intended agent.

~~~sh
npx skills add . --skill lookgrain-shoot-preflight
~~~

> Check the products in examples/drop.json before our next shoot. List the missing views first. Give me a CSV and a framing direction for each reviewable shot. Do not upload or generate anything.

### Use Node.js directly

With Node.js 20 or later, from the repository root run the following.

~~~sh
node skills/lookgrain-shoot-preflight/scripts/plan.mjs examples/drop.json --csv > my-shot-list.csv
~~~

## Bring your own products

Use the [sample input](examples/drop.json) as a starting point. Supply up to 250 rows per run. For a larger collection, split the input and use distinct product codes.

| Field | What to supply |
|---|---|
| sku | Unique style and colour code, up to 64 characters. Start with a letter or number. Periods, hyphens and underscores are allowed. |
| kind | knit, sweatshirt, shoe or bag |
| evidence | Comma-separated list of views you checked against approved photos. Leave blank if none are available. |
| views | Optional list of shots you want. Omit to use the defaults below. |

Knitwear defaults to front and detail, with back available. Sweatshirts include front, detail and back. Bags use front, detail and worn. Shoes use side, detail and worn, with sole available separately. Unsupported entries are flagged for correction. The script checks the declared views. It cannot verify what a photograph actually shows.

**REVIEW** means a starter study and the declared view are available. Check the product yourself. **HOLD PHOTO** needs a product image. **HOLD REFERENCE** needs a separate framing example. **FIX INPUT** means the row could not be planned. Do not send holds straight to a generator.

## When the next brief needs different references

The free CSV uses a fixed set of links. Open them for composition ideas. All example products differ from your own. Use your approved photos in Higgsfield or your preferred tool. Rights to third-party imagery and generation credits are separate.

For repeated searches, [Lookgrain Studio](https://lookgrain.com/pricing) is US$29 per month. A connected agent can [plan a shoot](https://lookgrain.com/developers#plan-shoot) with the first nonempty `studio_args` on each product and read the original evidence. A plan with three separate reference reads uses four calls. Reuse the plan if only the colour changes and the same framing works.

One way to test the value is to time two comparable briefs through approval, including any replacements. If the same references work across every style, keep using the free template.

Built by Lookgrain. This independent workflow has no affiliation with n8n or Higgsfield.
