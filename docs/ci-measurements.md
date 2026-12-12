# CI Measurement Status

## Historical baseline

| Run ID | Result | Duration |
| --- | --- | ---: |
| `48967297747` | Success | 357 s |
| `48967255555` | Success | 183 s |
| `48967287744` | Cancelled; excluded | 8 s |
| `48967277319` | Cancelled; excluded | 8 s |
| `48967266304` | Cancelled; excluded | 9 s |



| Run        | Total     | Install | Lint/Type | Unit | Integr. | E2E    | Build | Peak RAM | Peak disk | Result |
| :--------- | :---:     | :-----: | :-------: | :--: | :-----: | :-:    | :---: | :------: | :-------: | :----: |

| 1          |           |         |           |      |         |        |       |          |           |         |

| 2          |           |         |           |      |         |        |       |          |           |        |

| 3          |           |         |           |      |         |        |       |          |           |        |

| 4          |           |         |           |      |         |        |       |          |           |        |

| 5          |           |         |           |      |         |        |       |          |           |        |

| **Median** |           |         |           |      |         |        |       |          |           |        |


The two successful runs have a provisional median of **270 seconds**. This is
not a sufficient five-run baseline. The archived runs also include duplicate
resource-sampler steps from the earlier workflow, and provide no usable peak
resource measurements; treat their durations as reference only.

At this provisional median, 20% faster is **216 seconds or less**. A 25%
reduction would be **203 seconds or less**.

## Candidate results

No candidate timing runs or false-negative branch probe have been recorded.
Do not select or promote a candidate until it has at least five comparable
successful runs and the change-selection probe passes on a throwaway branch.

| Candidate | Successful runs | Median | Peak memory/disk | Flakes | Status |
| --- | ---: | ---: | --- | --- | --- |
| A | 0 | pending | pending | pending | Not measured |
| B | 0 | pending | pending | pending | Not measured |
| C | 0 | pending | pending | pending | Not measured |