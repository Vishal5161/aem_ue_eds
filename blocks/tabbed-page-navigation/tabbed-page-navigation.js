function getTabEntries(tabField) {
  if (!tabField) return [];

  const listItems = [...tabField.querySelectorAll('li')];

  // Handle composite multi-fields rendered as list items.
  if (listItems.length) {
    return listItems.map((item) => {
      const link = item.querySelector('a[href]');
      const labelContent = item.cloneNode(true);

      labelContent.querySelectorAll('a').forEach((anchor) => anchor.remove());

      return {
        label: labelContent.textContent.trim() || link?.textContent.trim() || '',
        url: link?.getAttribute('href') || '',
      };
    }).filter((tab) => tab.label && tab.url);
  }

  // Handle composite multi-fields rendered with horizontal separators.
  const groups = [];
  let currentGroup = [];

  [...tabField.children].forEach((child) => {
    if (child.tagName === 'HR') {
      if (currentGroup.length) groups.push(currentGroup);
      currentGroup = [];
    } else {
      currentGroup.push(child);
    }
  });

  if (currentGroup.length) groups.push(currentGroup);

  return groups.map((group) => {
    const wrapper = document.createElement('div');
    group.forEach((element) => wrapper.append(element.cloneNode(true)));

    const link = wrapper.querySelector('a[href]');
    const labelContent = wrapper.cloneNode(true);

    labelContent.querySelectorAll('a').forEach((anchor) => anchor.remove());

    return {
      label: labelContent.textContent.trim() || link?.textContent.trim() || '',
      url: link?.getAttribute('href') || '',
    };
  }).filter((tab) => tab.label && tab.url);
}

function appendAuthoredContent(target, source) {
  if (!source) return;

  [...source.childNodes].forEach((node) => {
    target.append(node.cloneNode(true));
  });
}

function getPagePath(url) {
  try {
    const parsedUrl = new URL(url, window.location.origin);
    return parsedUrl.pathname.replace(/\/+$/, '') || '/';
  } catch {
    return '';
  }
}

function decorateTabs(tabs, currentPath) {
  const navigation = document.createElement('nav');
  navigation.className = 'tabbed-page-navigation-tabs';
  navigation.setAttribute('aria-label', 'Related pages');

  const list = document.createElement('ul');
  list.className = 'tabbed-page-navigation-list';

  tabs.forEach((tab) => {
    const item = document.createElement('li');
    item.className = 'tabbed-page-navigation-item';

    const link = document.createElement('a');
    link.className = 'tabbed-page-navigation-link';
    link.href = tab.url;
    link.textContent = tab.label;

    const isActive = getPagePath(tab.url) === currentPath;

    if (isActive) {
      item.classList.add('active');
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }

    item.append(link);
    list.append(item);
  });

  navigation.append(list);
  return navigation;
}

export default function decorate(block) {
    console.log('BEFORE DECORATION:', block.innerHTML);
console.log('AUTHORED ROWS:', [...block.children].map((row, index) => ({
  index,
  html: row.innerHTML,
  text: row.textContent.trim(),
})));
  const rows = [...block.children];

  // Read the authored fields before rebuilding the block.
  const tabs = getTabEntries(rows[0]);
  const heading = rows[1];
  const description = rows[2];
  const imageRow = rows[3];
  const imageAlt = rows[4]?.textContent.trim() || '';

  const currentPath = getPagePath(window.location.pathname);

  const wrapper = document.createElement('div');
  wrapper.className = 'tabbed-page-navigation-wrapper';

  // Left content section.
  const content = document.createElement('div');
  content.className = 'tabbed-page-navigation-content';

  if (tabs.length) {
    content.append(decorateTabs(tabs, currentPath));
  }

  if (heading) {
    const headingContainer = document.createElement('div');
    headingContainer.className = 'tabbed-page-navigation-heading';
    appendAuthoredContent(headingContainer, heading);
    content.append(headingContainer);
  }

  if (description) {
    const descriptionContainer = document.createElement('div');
    descriptionContainer.className = 'tabbed-page-navigation-description';
    appendAuthoredContent(descriptionContainer, description);
    content.append(descriptionContainer);
  }

  // Right image section.
  const media = document.createElement('div');
  media.className = 'tabbed-page-navigation-media';

  const authoredImage = imageRow?.querySelector('picture, img');

  if (authoredImage) {
    let picture;

    if (authoredImage.tagName === 'PICTURE') {
      picture = authoredImage.cloneNode(true);
    } else {
      picture = document.createElement('picture');
      picture.append(authoredImage.cloneNode(true));
    }

    const image = picture.querySelector('img');

    if (image && imageAlt) {
      image.alt = imageAlt;
    }

    media.append(picture);
  }

  wrapper.append(content, media);

  block.replaceChildren(wrapper);
  block.classList.add('tabbed-page-navigation-loaded');
}
