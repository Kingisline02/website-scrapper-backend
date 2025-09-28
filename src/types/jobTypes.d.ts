export interface ScrapingJob {
    id: string;
    user_id: string;
    url_to_scrape: string;
    elements_to_scrape: string[];
    status: 'pending' | 'running' | 'completed' | 'failed';
    created_at: Date;
    updated_at: Date;
    scraped_data_s3_key?: string | null;
}
//# sourceMappingURL=jobTypes.d.ts.map