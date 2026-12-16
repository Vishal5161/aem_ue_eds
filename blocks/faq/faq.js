function getFieldContent(row) {
  return row?.firstElementChild || row;
}

function appendAuthoredContent(target, source) {
  if (!source) return;

  const content = getFieldContent(source);

  [...content.childNodes].forEach((node) => {
    target.append(node.cloneNode(true));
  });
}

/**
 * Reads repeated FAQ entries.
 *
 * Expected structure:
 * <div>
 *   <div>
 *     <hr>
 *     <p>Question 1</p>
 *     <p>Answer 1</p>
 *     <hr>
 *     <p>Question 2</p>
 *     <p>Answer 2</p>
 *     <hr>
 *   </div>
 * </div>
 */
function getFaqEntries(field) {
  if (!field) return [];

  const container = getFieldContent(field);
  const groups = [];
  let currentGroup = [];

  [...container.children].forEach((child) => {
    if (child.tagName === 'HR') {
      if (currentGroup.length) {
        groups.push(currentGroup);
      }

      currentGroup = [];
    } else {
      currentGroup.push(child);
    }
  });

  if (currentGroup.length) {
    groups.push(currentGroup);
  }

  return groups.map((group) => {
    const questionElement = group[0];
    const answerElements = group.slice(1);

    return {
      question: questionElement?.textContent.trim() || '',
      answerElements,
    };
  }).filter((entry) => (
    entry.question && entry.answerElements.length
  ));
}

function createFaqItem(entry, index, blockIndex, list) {
  const item = document.createElement('div');
  item.className = 'faq-item';

  const questionId = `faq-${blockIndex}-question-${index}`;
  const answerId = `faq-${blockIndex}-answer-${index}`;

  // Question button
  const questionButton = document.createElement('button');
  questionButton.className = 'faq-question';
  questionButton.type = 'button';
  questionButton.id = questionId;
  questionButton.setAttribute('aria-expanded', 'false');
  questionButton.setAttribute('aria-controls', answerId);

  const questionText = document.createElement('span');
  questionText.className = 'faq-question-text';
  questionText.textContent = entry.question;

  const icon = document.createElement('span');
  icon.className = 'faq-icon';
  icon.setAttribute('aria-hidden', 'true');

  questionButton.append(questionText, icon);

  // Answer panel
  const answer = document.createElement('div');
  answer.className = 'faq-answer';
  answer.id = answerId;
  answer.setAttribute('role', 'region');
  answer.setAttribute('aria-labelledby', questionId);
  answer.hidden = true;

  const answerContent = document.createElement('div');
  answerContent.className = 'faq-answer-content';

  entry.answerElements.forEach((element) => {
    appendAuthoredContent(answerContent, element);
  });

  answer.append(answerContent);

  // Single-open accordion behavior
  questionButton.addEventListener('click', () => {
    const isCurrentlyOpen = questionButton.getAttribute('aria-expanded') === 'true';

    // Close all FAQ items first.
    list.querySelectorAll('.faq-item').forEach((faqItem) => {
      faqItem.classList.remove('is-open');

      const button = faqItem.querySelector('.faq-question');
      const panel = faqItem.querySelector('.faq-answer');

      button.setAttribute('aria-expanded', 'false');
      panel.hidden = true;
    });

    // Open the clicked item if it was previously closed.
    if (!isCurrentlyOpen) {
      item.classList.add('is-open');
      questionButton.setAttribute('aria-expanded', 'true');
      answer.hidden = false;
    }
  });

  item.append(questionButton, answer);

  return item;
}

export default function decorate(block) {
  const rows = [...block.children];

  // Read authored fields.
  const headingRow = rows[0];
  const descriptionRow = rows[1];
  const questionsRow = rows[2];

  const entries = getFaqEntries(questionsRow);

  // Generate unique IDs when multiple FAQ blocks exist.
  const blockIndex = [
    ...document.querySelectorAll('.faq.block'),
  ].indexOf(block);

  // Main wrapper.
  const wrapper = document.createElement('div');
  wrapper.className = 'faq-wrapper';

  // Header.
  const header = document.createElement('div');
  header.className = 'faq-header';

  if (headingRow?.textContent.trim()) {
    const heading = document.createElement('h2');
    heading.className = 'faq-heading';
    heading.textContent = headingRow.textContent.trim();

    header.append(heading);
  }

  if (descriptionRow?.textContent.trim()) {
    const description = document.createElement('div');
    description.className = 'faq-description';

    appendAuthoredContent(description, descriptionRow);
    header.append(description);
  }

  // FAQ list.
  const list = document.createElement('div');
  list.className = 'faq-list';

  entries.forEach((entry, index) => {
    const faqItem = createFaqItem(
      entry,
      index,
      blockIndex,
      list,
    );

    list.append(faqItem);
  });

  // Build final block.
  wrapper.append(header, list);

  block.replaceChildren(wrapper);
  block.classList.add('faq-loaded');
}
