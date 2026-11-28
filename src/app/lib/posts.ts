export interface PostSummary {
   title: string
   date: string
   slug: string
}

export interface Post extends PostSummary {
   tags: string[]
   markdown: string
}
