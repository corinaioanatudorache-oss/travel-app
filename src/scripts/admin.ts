import type { BlogPost, Locale } from "../lib/database.types";

type AdminSession = {
  authenticated: boolean;
  isAdmin?: boolean;
  email?: string;
};

type ApiResult<T> = T & { error?: string };

function getRequiredElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`The admin page is missing ${selector}.`);
  return element;
}

const statusMessage = getRequiredElement<HTMLElement>("#admin-status");
const loginPanel = getRequiredElement<HTMLElement>("#login-panel");
const dashboardPanel = getRequiredElement<HTMLElement>("#dashboard-panel");
const loginForm = getRequiredElement<HTMLFormElement>("#login-form");
const postList = getRequiredElement<HTMLElement>("#post-list");
const editor = getRequiredElement<HTMLFormElement>("#post-editor");
const editorTitle = getRequiredElement<HTMLElement>("#editor-title");
const translationKeyInput = getRequiredElement<HTMLInputElement>("#translation-key");
const coverUrlInput = getRequiredElement<HTMLInputElement>("#cover-image-url");
const coverFileInput = getRequiredElement<HTMLInputElement>("#cover-image-file");
const coverPreview = getRequiredElement<HTMLImageElement>("#cover-preview");
const adminEmail = getRequiredElement<HTMLElement>("#admin-email");

let posts: BlogPost[] = [];

function showStatus(message: string, isError = false) {
  statusMessage.textContent = message;
  statusMessage.dataset.state = isError ? "error" : "success";
}

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options?.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...options?.headers,
    },
  });
  const result = await response.json() as ApiResult<T>;
  if (!response.ok) throw new Error(result.error ?? "The request could not be completed.");
  return result;
}

function renderPosts() {
  postList.replaceChildren();
  const grouped = new Map<string, BlogPost[]>();
  for (const post of posts) {
    const group = grouped.get(post.translation_key) ?? [];
    group.push(post);
    grouped.set(post.translation_key, group);
  }

  if (grouped.size === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-region";
    empty.textContent = "No stories yet. Start with a new story or edit a sample draft.";
    postList.append(empty);
    return;
  }

  for (const [key, translations] of grouped) {
    const row = document.createElement("article");
    row.className = "admin-post-row";
    const title = document.createElement("div");
    const heading = document.createElement("h3");
    heading.textContent = translations.find((post) => post.locale === "en")?.title
      ?? translations.find((post) => post.locale === "ro")?.title
      ?? "Untitled story";
    const details = document.createElement("p");
    details.textContent = translations
      .map((post) => `${post.locale.toUpperCase()} · ${post.is_published ? "Published" : "Draft"}`)
      .join("   /   ");
    title.append(heading, details);

    const actions = document.createElement("div");
    actions.className = "admin-row-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "button button-outline";
    edit.textContent = "Edit";
    edit.addEventListener("click", () => editPost(key));
    actions.append(edit);
    row.append(title, actions);
    postList.append(row);
  }
}

function field<T extends HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
  section: HTMLElement,
  name: string,
): T {
  const element = section.querySelector<T>(`[data-field="${name}"]`);
  if (!element) throw new Error(`Missing post editor field: ${name}`);
  return element;
}

function setTranslationFields(locale: Locale, post?: BlogPost) {
  const section = editor.querySelector<HTMLElement>(`[data-locale-fields="${locale}"]`);
  if (!section) throw new Error(`Missing ${locale} translation fields.`);

  field<HTMLInputElement>(section, "slug").value = post?.slug ?? "";
  field<HTMLInputElement>(section, "title").value = post?.title ?? "";
  field<HTMLTextAreaElement>(section, "description").value = post?.description ?? "";
  field<HTMLInputElement>(section, "destination").value = post?.destination ?? "";
  field<HTMLSelectElement>(section, "region").value = post?.region ?? "Europe";
  field<HTMLInputElement>(section, "category").value = post?.category ?? "";
  field<HTMLInputElement>(section, "cover_image_alt").value = post?.cover_image_alt ?? "";
  field<HTMLTextAreaElement>(section, "body_markdown").value = post?.body_markdown ?? "";
  field<HTMLInputElement>(section, "is_featured").checked = post?.is_featured ?? false;
  field<HTMLInputElement>(section, "is_published").checked = post?.is_published ?? false;
  field<HTMLInputElement>(section, "publish_date").value = post?.published_at?.slice(0, 10) ?? "";
}

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

for (const locale of ["en", "ro"] as const) {
  const section = editor.querySelector<HTMLElement>(`[data-locale-fields="${locale}"]`);
  if (!section) throw new Error(`Missing ${locale} translation fields.`);
  const titleField = field<HTMLInputElement>(section, "title");
  const slugField = field<HTMLInputElement>(section, "slug");
  let generatedSlug = "";

  titleField.addEventListener("input", () => {
    if (!slugField.value || slugField.value === generatedSlug) {
      generatedSlug = slugify(titleField.value);
      slugField.value = generatedSlug;
    }
  });
}

function editPost(key: string) {
  const translations = posts.filter((post) => post.translation_key === key);
  const english = translations.find((post) => post.locale === "en");
  const romanian = translations.find((post) => post.locale === "ro");
  translationKeyInput.value = key;
  coverUrlInput.value = english?.cover_image_url ?? romanian?.cover_image_url ?? "";
  updateCoverPreview();
  setTranslationFields("en", english);
  setTranslationFields("ro", romanian);
  editorTitle.textContent = english?.title ?? romanian?.title ?? "Edit story";
  editor.hidden = false;
  editor.scrollIntoView({ behavior: "smooth", block: "start" });
}

function updateCoverPreview() {
  const url = coverUrlInput.value.trim();
  coverPreview.hidden = !url;
  coverPreview.alt = "Cover image preview";
  coverPreview.src = url;
  coverPreview.onerror = () => {
    coverPreview.hidden = true;
    showStatus("The cover image preview could not be loaded.", true);
  };
}

function readTranslation(locale: Locale) {
  const section = editor.querySelector<HTMLElement>(`[data-locale-fields="${locale}"]`);
  if (!section) throw new Error(`Missing ${locale} translation fields.`);
  const title = field<HTMLInputElement>(section, "title").value.trim();
  const slug = field<HTMLInputElement>(section, "slug").value.trim();
  const description = field<HTMLTextAreaElement>(section, "description").value.trim();
  const destination = field<HTMLInputElement>(section, "destination").value.trim();
  const category = field<HTMLInputElement>(section, "category").value.trim();
  const body = field<HTMLTextAreaElement>(section, "body_markdown").value.trim();
  const isPublished = field<HTMLInputElement>(section, "is_published").checked;

  if (![title, slug, description, destination, category, body].some(Boolean)) return null;

  return {
    locale,
    slug,
    title,
    description,
    destination,
    region: field<HTMLSelectElement>(section, "region").value,
    category,
    body_markdown: field<HTMLTextAreaElement>(section, "body_markdown").value,
    cover_image_url: coverUrlInput.value.trim(),
    cover_image_alt: field<HTMLInputElement>(section, "cover_image_alt").value.trim(),
    is_featured: field<HTMLInputElement>(section, "is_featured").checked,
    is_published: isPublished,
    publish_date: field<HTMLInputElement>(section, "publish_date").value || null,
  };
}

async function refreshPosts() {
  const result = await requestJson<{ posts: BlogPost[] }>("/api/admin/posts");
  posts = result.posts;
  renderPosts();
}

async function loadAdmin() {
  try {
    const session = await requestJson<AdminSession>("/api/admin/session");
    if (!session.authenticated || !session.isAdmin) {
      loginPanel.hidden = false;
      dashboardPanel.hidden = true;
      return;
    }

    loginPanel.hidden = true;
    dashboardPanel.hidden = false;
    adminEmail.textContent = session.email ?? "";
    await refreshPosts();
  } catch (error) {
    showStatus(error instanceof Error ? error.message : "Could not connect to the publishing service.", true);
  }
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(loginForm);
  const submitButton = loginForm.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (submitButton) submitButton.disabled = true;

  try {
    await requestJson("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({
        email: formData.get("email"),
        password: formData.get("password"),
      }),
    });
    loginForm.reset();
    showStatus("Signed in successfully.");
    await loadAdmin();
  } catch (error) {
    showStatus(error instanceof Error ? error.message : "Sign-in failed.", true);
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});

document.querySelector<HTMLButtonElement>("#logout")?.addEventListener("click", async () => {
  try {
    await requestJson("/api/admin/logout", { method: "POST", body: "{}" });
    posts = [];
    editor.hidden = true;
    loginPanel.hidden = false;
    dashboardPanel.hidden = true;
    showStatus("You have signed out.");
  } catch (error) {
    showStatus(error instanceof Error ? error.message : "Sign-out failed.", true);
  }
});

document.querySelector<HTMLButtonElement>("#new-post")?.addEventListener("click", () => {
  editor.reset();
  translationKeyInput.value = crypto.randomUUID();
  coverUrlInput.value = "";
  updateCoverPreview();
  setTranslationFields("en");
  setTranslationFields("ro");
  editorTitle.textContent = "New story";
  editor.hidden = false;
  editor.scrollIntoView({ behavior: "smooth", block: "start" });
  showStatus("");
});

document.querySelector<HTMLButtonElement>("#cancel-edit")?.addEventListener("click", () => {
  editor.hidden = true;
  showStatus("");
});

coverUrlInput.addEventListener("change", updateCoverPreview);

coverFileInput.addEventListener("change", async () => {
  const image = coverFileInput.files?.[0];
  if (!image) return;
  const data = new FormData();
  data.set("image", image);

  try {
    showStatus("Uploading and checking your image…");
    const response = await requestJson<{ url: string }>("/api/admin/upload", {
      method: "POST",
      body: data,
    });
    coverUrlInput.value = response.url;
    updateCoverPreview();
    showStatus("Image uploaded.");
  } catch (error) {
    showStatus(error instanceof Error ? error.message : "Image upload failed.", true);
  } finally {
    coverFileInput.value = "";
  }
});

editor.addEventListener("submit", async (event) => {
  event.preventDefault();
  const translations = [readTranslation("en"), readTranslation("ro")].filter(
    (translation): translation is NonNullable<typeof translation> => translation !== null,
  );
  if (translations.length === 0) {
    showStatus("Fill out at least one language version before saving.", true);
    return;
  }

  const submitButton = editor.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (submitButton) submitButton.disabled = true;

  try {
    const result = await requestJson<{ posts: BlogPost[] }>("/api/admin/posts", {
      method: "POST",
      body: JSON.stringify({
        translation_key: translationKeyInput.value,
        translations,
      }),
    });
    posts = [
      ...posts.filter((post) => post.translation_key !== translationKeyInput.value),
      ...result.posts,
    ].sort((a, b) => b.updated_at.localeCompare(a.updated_at));
    renderPosts();
    editor.hidden = true;
    showStatus("Story saved. Published versions are now live.");
  } catch (error) {
    showStatus(error instanceof Error ? error.message : "The story could not be saved.", true);
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});

void loadAdmin();
