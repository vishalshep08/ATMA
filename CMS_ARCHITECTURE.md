# CMS Editor Architecture - Step-by-Step Implementation Plan

## Overview
A hybrid multi-layout CMS where each page type can have a specialized editor while sharing a common database structure.

---

## Database Structure

### `landing_pages` table schema:
```sql
CREATE TABLE landing_pages (
  id uuid PRIMARY KEY,
  slug varchar UNIQUE NOT NULL,
  title varchar NOT NULL,
  description text,
  layout_type varchar DEFAULT 'generic',  -- NEW FIELD
  content jsonb DEFAULT '{"sections":[]}',
  status varchar DEFAULT 'draft',
  editor_id uuid REFERENCES profiles(id),
  admin_id uuid REFERENCES profiles(id),
  parent_version_id uuid REFERENCES landing_pages(id),
  rejection_reason text,
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now(),
  published_at timestamp
);

-- Indexes
CREATE INDEX idx_slug_status ON landing_pages(slug, status);
CREATE INDEX idx_layout_type ON landing_pages(layout_type);
CREATE UNIQUE INDEX idx_published_pages ON landing_pages(slug) 
  WHERE status='published' AND parent_version_id IS NULL;
```

### `layout_type` values:
```
'generic'       - Standard pages (About, Contact, etc) - Multiple sections
'home'          - Homepage with carousel, news, stats, services
'schemes'       - Schemes/Plans with table + card layout
'news'          - News & Updates list layout
'instructions'  - Documents & instructions with accordion layout
'directory'     - Directory/team listings with cards
```

---

## Editor Structure

### Navigation Map:

```
/editor/dashboard
├── /                          ← Main dashboard with quick access + page list
├── /new                       ← Create new page (auto-detects layout_type)
├── /home                      ← Home page specific editor
├── /pages/[slug]              ← Generic page editor (About, Contact, etc)
├── /schemes/[slug]            ← Schemes table editor
├── /news/[slug]               ← News list editor
└── /instructions/[slug]       ← Instructions/docs editor
```

---

## Implementation Phases

### Phase 1: Core Infrastructure (Current)
✅ Dashboard with quick access to different page types
✅ Database schema with `layout_type` field
✅ Generic page editor for standard layouts

### Phase 2: Home Page Editor (COMPLETED)
✅ `/editor/dashboard/home` - Edit carousel, news, about, stats
✅ Section-based management
✅ Version control integration

### Phase 3: Schemes Editor (TODO)
- Create `/editor/dashboard/schemes/[slug]/page.js`
- Features:
  - Scheme table with columns: Name, Eligibility, Benefits, Documents
  - Add/edit/delete individual schemes
  - File upload for scheme documents
  - Preview as cards + table views

### Phase 4: News Editor (TODO)
- Create `/editor/dashboard/news/[slug]/page.js`
- Features:
  - News list management
  - Category filtering
  - Featured image upload
  - Rich text body editing
  - Publish date scheduling

### Phase 5: Instructions Editor (TODO)
- Create `/editor/dashboard/instructions/[slug]/page.js`
- Features:
  - Accordion-based instructions
  - File/document download management
  - Step-by-step guides
  - PDF embedding

### Phase 6: Generic Page Editor Enhancement
- Keep existing `/editor/dashboard/edit/[id]` for backward compatibility
- Support any custom layout via sections

---

## Editor Creation Template

Each specialized editor follows this pattern:

```jsx
'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter, useParams } from 'next/navigation';

export default function SpecializedPageEditor() {
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [userId, setUserId] = useState(null);

  // 1. Auth check
  useEffect(() => {
    const checkAuth = async () => {
      const { data: userData } = await supabase.auth.getUser();
      // ... verify editor role
      setLoading(false);
    };
    checkAuth();
  }, []);

  // 2. Load page data
  const loadPage = async (slug) => {
    const { data } = await supabase
      .from('landing_pages')
      .select('*')
      .eq('slug', slug)
      .eq('status', 'published')
      .single();
    // ... set form data
  };

  // 3. Render layout-specific form fields
  
  // 4. Save with version control
  const handleSave = async (action) => {
    // Create or update page
    // If editing published page: create parent_version_id link
  };

  // 5. Preview render

  return (
    <div>
      {/* Editor form specific to this layout */}
      {/* Live preview */}
    </div>
  );
}
```

---

## Content Structures by Layout Type

### `generic` layout:
```json
{
  "sections": [
    {
      "id": "unique_id",
      "title": "Section Title",
      "body": "<html>content</html>",
      "image_url": "https://...",
      "image_position": { "x": 0, "y": 0, "width": 300, "height": 200 }
    }
  ]
}
```

### `home` layout:
```json
{
  "sections": [
    {
      "type": "carousel",
      "images": ["url1", "url2", "url3", "url4", "url5"]
    },
    {
      "type": "news_ticker",
      "items": ["News 1", "News 2", "News 3"]
    },
    {
      "type": "intro",
      "body": "<p>Introduction</p>",
      "image_url": "https://..."
    },
    {
      "type": "about",
      "mission": "...",
      "vision": "...",
      "objectives": ["obj1", "obj2"]
    }
  ]
}
```

### `schemes` layout:
```json
{
  "sections": [
    {
      "id": "scheme_1",
      "name": "Seed Subsidy",
      "eligibility": "Small farmers",
      "benefits": "50% subsidy",
      "documents": ["url_to_doc1", "url_to_doc2"],
      "icon": "icon_name"
    }
  ]
}
```

### `news` layout:
```json
{
  "sections": [
    {
      "id": "news_1",
      "title": "News Title",
      "body": "<p>News content</p>",
      "featured_image": "url",
      "category": "Updates",
      "published_date": "2025-11-16",
      "featured": true
    }
  ]
}
```

---

## Frontend Component Changes

### Current: `/src/app/page.js`
Currently renders hardcoded sections.

### Updated: `/src/app/page.js` (TODO)
Should fetch home page data from `landing_pages` table:

```jsx
async function getHomePage() {
  const { data } = await supabase
    .from('landing_pages')
    .select('content')
    .eq('slug', 'home')
    .eq('status', 'published')
    .is('parent_version_id', null)
    .single();
  
  return data?.content?.sections || [];
}
```

Then render components based on section `type`:
```jsx
{sections.map(section => {
  switch(section.type) {
    case 'carousel': return <Carousel images={section.images} />;
    case 'news_ticker': return <NewsTicker items={section.items} />;
    // ...
  }
})}
```

---

## Recommended Next Steps

1. **Add `layout_type` column** to existing `landing_pages` table
2. **Create Schemes Editor** (`/editor/dashboard/schemes/[slug]`)
3. **Create News Editor** (`/editor/dashboard/news/[slug]`)
4. **Update Frontend** to fetch home page from database
5. **Create Admin Editor Dispatcher** to handle approvals
6. **Add Document Upload** support for schemes/instructions

---

## Benefits of This Approach

✅ **Scalable**: Add new layout types without breaking existing code
✅ **Flexible**: Each page type gets a custom UI tailored to its needs
✅ **Maintainable**: Common database + version control logic
✅ **Powerful**: Future-proof for complex page structures
✅ **Editor-Friendly**: Specialized interfaces for each content type
✅ **Admin-Friendly**: One approval workflow for all types

---

## Migration Strategy

For existing pages:
```sql
-- Add layout_type to existing pages
UPDATE landing_pages SET layout_type = 'generic' WHERE layout_type IS NULL;

-- Specific pages get their type
UPDATE landing_pages SET layout_type = 'home' WHERE slug = 'home';
UPDATE landing_pages SET layout_type = 'schemes' WHERE slug = 'schemes';
```
