# Diagram sources

Mermaid sources of the UC1, UC2 and UC3 diagrams in `docs/PA-2-15-11-2026/images/` (Design Document, Sections 3.1, 3.2 and 3.3).

| Source | Image |
| :--- | :--- |
| `uc1_UML.mmd` | `images/uc1_UML.png` |
| `uc1_sequence.mmd` | `images/uc1_sequence.png` |
| `uc2_UML.mmd` | `images/uc2_UML.png` |
| `uc2_sequence.mmd` | `images/uc2_sequence.png` |
| `uc2_state.mmd` | `images/uc2_state.png` |
| `uc3_sequence.mmd` | `images/uc3_sequence.png` |

Rendered with the Mermaid CLI (`mmdc`):

```
mmdc -i uc1_UML.mmd -o ../images/uc1_UML.png -t dark -b "#1e1e1e" -s 2
mmdc -i uc2_UML.mmd -o ../images/uc2_UML.png -t dark -b "#1e1e1e" -s 2
mmdc -i uc1_sequence.mmd -o ../images/uc1_sequence.png -w 1100 -s 2
mmdc -i uc2_sequence.mmd -o ../images/uc2_sequence.png -w 1100 -s 2
mmdc -i uc2_state.mmd -o ../images/uc2_state.png -s 2
mmdc -i uc3_sequence.mmd -o ../images/uc3_sequence.png -w 1100 -s 2
```
