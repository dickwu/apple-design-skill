# Copy in Brazilian Portuguese

Use this file when the interface, a review, or a suggested label is in Portuguese. For English copy, use `writing.md`.

## What is Apple's and what is ours

| Topic | Source |
| --- | --- |
| Clear, short, action-first labels; no "Click here"; say what the action does | `writing.md › Best practices` (Apple text, in English) |
| Title-style capitalization for button labels, and starting them with a verb | `buttons.md › Content` (Apple text, in English) |
| Sentence case for Portuguese labels | **This skill's decision.** The guidelines available here are in English and say nothing about Portuguese. |
| Portuguese label strings in the table below | **Skill suggestions.** Confirm each one against the iOS interface in Portuguese on a device before you ship. |

## Capitalization

- Buttons, alert titles, labels, and headings in Portuguese: sentence case. Only the first word and proper nouns start with a capital.
- Apple's English buttons use title case (`buttons.md › Content`). Do not translate that rule literally; keep one convention per element type.
- Examples: "Adicionar ao carrinho", "Configurações de privacidade", "Você tem novas mensagens".

## Button and system labels

| English | Portuguese | Status |
| --- | --- | --- |
| Cancel | Cancelar | Skill suggestion |
| Done | Concluído | Skill suggestion. Closes a sheet after saving. |
| Back | Voltar | Skill suggestion. Goes to the previous step; does not close the sheet. |
| Close | Fechar | Skill suggestion. Closes without saving. |
| Continue / Next | Continuar | Pick one and keep it. |
| Get Started | Começar | Skill suggestion. Starts a flow. |
| Add | Adicionar | Skill suggestion. Creates an item. |
| Edit | Editar | Skill suggestion. Enters edit mode. |
| Delete | Excluir or Apagar | Pick one and keep it across the product. |
| Share | Compartilhar | Skill suggestion. Use with the share icon. |
| Search | Pesquisar | Skill suggestion. |
| Save | Salvar | Skill suggestion. |
| Settings | Ajustes or Configurações | Pick one and keep it. |
| Try Again | Tentar novamente | Skill suggestion. For recoverable errors. |
| OK | OK | Only for purely informational alerts with no other action. |

## Rules

- Start the label with a verb: "Enviar", "Salvar", "Adicionar". Use "Concluído" for a finished state, not for an action.
- Do not write "Clique aqui" or "Saiba mais" alone. Name the destination: "Saiba mais sobre cartões de crédito".
- Keep one term per action across the whole product. If the delete action is "Excluir" on one screen, it is "Excluir" on every screen.
- Use "seu" and "sua" only when they add meaning. "Favoritos" is clearer than "Seus favoritos" as a list heading.
- Error messages say what happened and what the person can do: "Não foi possível salvar. Verifique sua conexão e tente novamente." Do not blame the person.
- Placeholder text in a field is a hint, not a label. Keep a visible label above the field, as `text-fields.md` requires for English.
- Keep sentences short. If a label needs a sentence to explain it, the label is probably too vague.

## Examples

| Instead of | Write | Why |
| --- | --- | --- |
| Clique aqui | Ver detalhes da fatura | Names the destination |
| Seus favoritos | Favoritos | Shorter, same meaning |
| Bora lá! | Continuar | Clear action, no joke |
| Você digitou errado | Confira o e-mail e tente de novo | Says what to do, does not blame |
| Erro 500 | Não foi possível carregar. Tentar novamente | Plain words and a next step |

## Checks before delivery

- Does every button start with a verb, or is it a completed state such as "Concluído"?
- Is the capitalization the same for every element of the same type?
- Does any sentence depend on color, position, or shape to make sense?
- Does the text still make sense read aloud and when translated?
- Does each Portuguese label that came from this file still carry its "skill suggestion" status in your report?
