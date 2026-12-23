# GLYNT LPG OPS | From a refill to a reconciled till

When I managed LPG depot operations, I needed to explain two numbers at the end of a shift. How much gas should be left, and how much cash should be in the drawer? A single refill can change both by different amounts, especially when someone pays partly by card.

I built GLYNT LPG OPS to connect sales, stock, supplier records and daily cash-up across depots. This case study follows one sale through a lost connection and a correction.

**[Try the interactive receipt →](https://colthedreamer.github.io/glynt-lpg-ops-case-study/)** &nbsp; · &nbsp; [Read the example code](docs/ledger.js) &nbsp; · &nbsp; [See the tests](tests/ledger.test.js)

[![Portfolio simulation showing one 7.5 kg sale after a retry, with one stock movement and two payment methods](demo-preview.png)](https://colthedreamer.github.io/glynt-lpg-ops-case-study/)

*This is a purpose-built simulation with invented values. It runs in the browser, independently of the private application.*

## What happens when the connection drops?

A cashier sells 7.50 kg at R36.00 per kilogram. The buyer pays R90 in cash and R180 by card. The station records the sale, but the connection drops before the cashier sees confirmation.

| Event | LPG on hand | Expected drawer cash | Card total | Entries |
|---|---:|---:|---:|---:|
| Shift opens | 120.00 kg | R250.00 | R0.00 | 0 |
| Sale recorded | 112.50 kg | R340.00 | R180.00 | 1 |
| Same receipt retried | 112.50 kg | R340.00 | R180.00 | 1 |
| Sale reversed | 120.00 kg | R250.00 | R0.00 | 2 |

The receipt identity matters. Two people can buy the same quantity at the same price, so comparing amounts alone could erase a genuine sale. In this example a retry carries the same reference within a station. A changed quantity under that reference raises an error. A reversal uses the original movement and preserves both entries for review.

## How the product fits together

```mermaid
flowchart TD
  A[Cashier at an open till] --> B[Station and role checks]
  B --> C[Record sale and payment split]
  C --> D[Stock movement in kg]
  C --> E[Cash and card totals]
  F[Supplier delivery] --> D
  D --> G[Stock review]
  E --> H[Cashier declaration and evidence]
  G --> I[Manager reviews daily exceptions]
  H --> I
```

I built the user interface with **React and Vite**, the API with **TypeScript and Express**, and the operational records around **PostgreSQL transactions**. Supabase provides authentication and private file storage.

Three decisions came directly from depot work.

- **Keep shifts separate.** A cashier opens a till with a float. Receipts against older invoices need to be distinguishable from new sales when reviewing the day.
- **Make corrections traceable.** Reversing a sale must account for the original inventory movement. Using the current product configuration could put stock back in the wrong place.
- **Keep each station's records separate.** The server checks station membership and role before acting. Managers can compare authorised depots while the cashier works in the selected station.

## My contribution

I translated the depot workflows into requirements, designed the application and data model, implemented the software and documented operating procedures. I used coding agents for parts of the implementation, automated tests and analysis. I reviewed the results against the operational rules.

My [ESP32-S3 weighing project](https://github.com/colthedreamer/lpg-scale-hardware) explores how physical measurements could enter this process. Connecting the physical scale to the POS remains a separate integration step.

## Run the public example

Open [docs/index.html](docs/index.html) locally after downloading the repository. The example uses whole grams and cents, stores its entries in memory and starts over on refresh. It has no dependencies or account setup.

With Node.js 20 or later, run the seven tests from the repository root.

```sh
node --test tests/ledger.test.js
```

The tests cover split payments, retries, conflicting receipt values, invalid amounts, insufficient stock, reversals and station separation. They exercise the public model. Database concurrency, authentication, payment processing and offline synchronisation are outside the simulation.

[Coltart Sithole · Engineering portfolio](https://github.com/colthedreamer) · [Solar inspection on Raspberry Pi](https://github.com/colthedreamer/pv-inspection-edge-ai)
