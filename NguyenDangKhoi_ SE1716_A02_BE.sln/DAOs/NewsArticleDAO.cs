using BOs.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DAOs
{
    public class NewsArticleDAO
    {
        private FunewsManagementSystemDbContext _context;
        private static NewsArticleDAO _instance;
        public NewsArticleDAO(FunewsManagementSystemDbContext context)
        {
            _context = context;
        }
        public static NewsArticleDAO Instance
        {
            get
            {
                if (_instance == null)
                {
                    var context = new FunewsManagementSystemDbContext();
                    _instance = new NewsArticleDAO(context);
                }
                return _instance;
            }
        }
        public List<NewsArticle> GetAllNewsArticles() => _context.NewsArticles.Include("Category").Include("CreatedBy").Include("UpdatedBy").Include("Tags").ToList();
        public NewsArticle GetNewsArticleById(int id) => _context.NewsArticles.Include("Category").Include("CreatedBy").Include("UpdatedBy").Include("Tags").FirstOrDefault(na => na.NewsArticleId == id);
        public List<NewsArticle> GetActiveNewsArticles() => _context.NewsArticles.Where(na => na.NewsStatus).Include("Category").Include("CreatedBy").Include("UpdatedBy").Include("Tags").ToList();
        public List<NewsArticle> GetNewsArticlesByCreatedBy(int createdById) => _context.NewsArticles.Where(na => na.CreatedById == createdById).Include("Category").Include("CreatedBy").Include("UpdatedBy").Include("Tags").ToList();
        public List<NewsArticle> GetNewsArticlesByDateRange(DateTime startDate, DateTime endDate) => _context.NewsArticles.Where(na => na.CreatedDate >= startDate && na.CreatedDate <= endDate).Include("Category").Include("CreatedBy").Include("UpdatedBy").Include("Tags").ToList();
        public void AddNewsArticle(NewsArticle newsArticle)
        {
            // Tạo context mới với tracking enabled cho operation này
            using (var context = new FunewsManagementSystemDbContext())
            {
                // Override NoTracking behavior
                context.ChangeTracker.QueryTrackingBehavior = QueryTrackingBehavior.TrackAll;

                // Lấy danh sách TagIds
                var tagIds = newsArticle.Tags?.Select(t => t.TagId).ToList() ?? new List<int>();

                // Clear tags collection
                newsArticle.Tags = new List<Tag>();

                // Load existing tags từ database
                if (tagIds.Any())
                {
                    var existingTags = context.Tags
                        .Where(t => tagIds.Contains(t.TagId))
                        .ToList();

                    // Assign existing tags to article
                    newsArticle.Tags = existingTags;
                }

                // Add article to context
                context.NewsArticles.Add(newsArticle);
                context.SaveChanges();
            }
        }

        public void UpdateNewsArticle(NewsArticle newsArticle)
        {
            // Tạo context mới với tracking enabled cho operation này
            using (var context = new FunewsManagementSystemDbContext())
            {
                // Override NoTracking behavior
                context.ChangeTracker.QueryTrackingBehavior = QueryTrackingBehavior.TrackAll;

                // Load existing article with tags
                var existingArticle = context.NewsArticles
                     .Include(na => na.Tags)
                     .FirstOrDefault(na => na.NewsArticleId == newsArticle.NewsArticleId);

                if (existingArticle == null) return;

                // Update basic properties
                existingArticle.NewsTitle = newsArticle.NewsTitle;
                existingArticle.Headline = newsArticle.Headline;
                existingArticle.NewsContent = newsArticle.NewsContent;
                existingArticle.NewsSource = newsArticle.NewsSource;
                existingArticle.CategoryId = newsArticle.CategoryId;
                existingArticle.NewsStatus = newsArticle.NewsStatus;
                existingArticle.UpdatedById = newsArticle.UpdatedById;
                existingArticle.ModifiedDate = newsArticle.ModifiedDate;

                // Update tags
                var newTagIds = newsArticle.Tags?.Select(t => t.TagId).ToList() ?? new List<int>();

                // Load new tags from database
                var newTags = newTagIds.Any()
                    ? context.Tags.Where(t => newTagIds.Contains(t.TagId)).ToList()
                    : new List<Tag>();

                // Clear existing tags and add new ones
                existingArticle.Tags.Clear();
                foreach (var tag in newTags)
                {
                    existingArticle.Tags.Add(tag);
                }

                context.SaveChanges();
            }
        }

        public void DeleteNewsArticle(int id)
        {
            // Tạo context mới với tracking enabled cho operation này
            using (var context = new FunewsManagementSystemDbContext())
            {
                // Override NoTracking behavior
                context.ChangeTracker.QueryTrackingBehavior = QueryTrackingBehavior.TrackAll;

                // Load article với tags
                var newsArticle = context.NewsArticles
                    .Include(na => na.Tags)
                    .FirstOrDefault(na => na.NewsArticleId == id);

                if (newsArticle != null)
                {
                    // Clear tags trước khi xóa article để xóa các records trong NewsTag table
                    newsArticle.Tags.Clear();
                    context.SaveChanges();

                    // Sau đó xóa article
                    context.NewsArticles.Remove(newsArticle);
                    context.SaveChanges();
                }
            }
        }

        public List<NewsArticle> SearchNewsArticles(string? title, int? categoryId, string? tagName)
        {
            var query = _context.NewsArticles.Include("Category").Include("CreatedBy").Include("UpdatedBy").Include("Tags").AsQueryable();

            if (!string.IsNullOrEmpty(title))
            {
                query = query.Where(na => na.NewsTitle.Contains(title));
            }

            if (categoryId.HasValue)
            {
                query = query.Where(na => na.CategoryId == categoryId.Value);
            }

            if (!string.IsNullOrEmpty(tagName))
            {
                query = query.Where(na => na.Tags.Any(t => t.TagName.Contains(tagName)));
            }

            return query.ToList();
        }
    }
}
