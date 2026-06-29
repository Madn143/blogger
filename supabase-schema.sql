-- Create posts table
CREATE TABLE public.posts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    author_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create comments table
CREATE TABLE public.comments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

-- Policies for posts
-- 1. Anyone can view posts
CREATE POLICY "Anyone can view posts" 
ON public.posts FOR SELECT 
USING (true);

-- 2. Authenticated users can insert posts
CREATE POLICY "Authenticated users can create posts" 
ON public.posts FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = author_id);

-- 3. Users can update their own posts
CREATE POLICY "Users can update own posts" 
ON public.posts FOR UPDATE 
TO authenticated 
USING (auth.uid() = author_id);

-- 4. Users can delete their own posts
CREATE POLICY "Users can delete own posts" 
ON public.posts FOR DELETE 
TO authenticated 
USING (auth.uid() = author_id);

-- Policies for comments
-- 1. Anyone can view comments
CREATE POLICY "Anyone can view comments" 
ON public.comments FOR SELECT 
USING (true);

-- 2. Authenticated users can insert comments
CREATE POLICY "Authenticated users can create comments" 
ON public.comments FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = author_id);

-- 3. Users can update their own comments
CREATE POLICY "Users can update own comments" 
ON public.comments FOR UPDATE 
TO authenticated 
USING (auth.uid() = author_id);

-- 4. Users can delete their own comments
CREATE POLICY "Users can delete own comments" 
ON public.comments FOR DELETE 
TO authenticated 
USING (auth.uid() = author_id);
