import axios from 'axios';
import { XMLParser } from 'fast-xml-parser';
import dotenv from 'dotenv';

dotenv.config();

const parser = new XMLParser();

// Core config directly mapped to the article parameters
const CONFIG = {
    sitemapUrl: process.env.SITEMAP_URL,
    requestMethod: (process.env.REQUEST_METHOD || 'head').toLowerCase(),
    followRedirects: process.env.FOLLOW_REDIRECTS !== 'false',
    timeoutMs: parseInt(process.env.TIMEOUT_MS) || 10000,
    maxConcurrency: parseInt(process.env.MAX_CONCURRENCY) || 10
};

async function getUrlsFromSitemap(url) {
    const response = await axios.get(url, { timeout: CONFIG.timeoutMs });
    const jsonObj = parser.parse(response.data);
    
    let links = [];
    if (jsonObj.urlset && jsonObj.urlset.url) {
        const urlData = Array.isArray(jsonObj.urlset.url) ? jsonObj.urlset.url : [jsonObj.urlset.url];
        links = urlData.map(u => u.loc);
    }
    return links;
}

async function checkUrl(url) {
    try {
        const response = await axios({
            method: CONFIG.requestMethod,
            url: url,
            timeout: CONFIG.timeoutMs,
            maxRedirects: CONFIG.followRedirects ? 5 : 0,
            validateStatus: (status) => status < 400 // Throw error for 4xx/5xx status codes
        });
        return { url, status: 'ALIVE', code: response.status };
    } catch (error) {
        const errorCode = error.response ? error.response.status : 'TIMEOUT/NETWORK_ERR';
        return { url, status: 'BROKEN', code: errorCode };
    }
}

async function runMonitor() {
    if (!CONFIG.sitemapUrl) {
        console.error("[-] Missing SITEMAP_URL in configuration.");
        return;
    }

    try {
        console.log(`[+] Extracting source paths from sitemap...`);
        const targetUrls = await getUrlsFromSitemap(CONFIG.sitemapUrl);
        console.log(`[+] Queue populated. Total URLs to evaluate: ${targetUrls.length}`);
        
        const brokenLinks = [];
        const pool = new Set();
        
        // Managing strict maxConcurrency limit without heavy worker libraries
        for (const url of targetUrls) {
            if (pool.size >= CONFIG.maxConcurrency) {
                await Promise.race(pool);
            }

            const promise = checkUrl(url).then(result => {
                pool.delete(promise);
                if (result.status === 'BROKEN') {
                    console.log(`[❌ BROKEN] (${result.code}) -> ${result.url}`);
                    brokenLinks.push(result);
                } else {
                    console.log(`[✅ LIVE] (${result.code}) -> ${result.url}`);
                }
            });

            pool.add(promise);
        }
        
        await Promise.all(pool);
        
        console.log(`\n[★] Scan complete. Found ${brokenLinks.length} broken links out of ${targetUrls.length} total paths.`);
        
    } catch (error) {
        console.error(`[-] Operational Monitoring Failure: ${error.message}`);
    }
}

runMonitor();