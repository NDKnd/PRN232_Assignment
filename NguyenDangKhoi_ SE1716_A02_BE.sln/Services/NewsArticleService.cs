using BOs.DTOs;
using BOs.Models;
using Repository;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Service
{
    public class NewsArticleService : INewsArticleService
    {
        private readonly INewsArticleRepository _repository;
        private readonly ICategoryService _categoryService;
        private readonly ITagRepository _tagRepository;
        public NewsArticleService(INewsArticleRepository repository, ICategoryService categoryService, ITagRepository tagRepository)
        {
            _repository = repository;
            _categoryService = categoryService;
            _tagRepository = tagRepository;
        }
        public List<NewsArticle> GetAllNewsArticles() => _repository.GetAllNewsArticles();

        public NewsArticle GetNewsArticleById(int id) => _repository.GetNewsArticleById(id);

        public List<NewsArticle> GetActiveNewsArticles() => _repository.GetActiveNewsArticles();

        public List<NewsArticle> GetNewsArticlesByCreatedBy(int createdById) => _repository.GetNewsArticlesByCreatedBy(createdById);

        public List<NewsArticle> GetNewsArticlesByDateRange(DateTime startDate, DateTime endDate) => _repository.GetNewsArticlesByDateRange(startDate, endDate);

        public void AddNewsArticle(CreateNewsArticleRequest request, int createdById)
        {
            var category = _categoryService.GetCategoryById(request.CategoryId);
            if (category == null)
            {
                throw new ArgumentException($"Category with ID {request.CategoryId} does not exist.");
            }
            var newsArticle = new NewsArticle
            {
                NewsTitle = request.NewsTitle,
                Headline = request.Headline,
                NewsContent = request.NewsContent,
                NewsSource = request.NewsSource,
                CategoryId = request.CategoryId,
                NewsStatus = request.NewsStatus,
                // ✅ Chỉ tạo lightweight Tag objects với TagId, DAO sẽ replace bằng existing entities
                Tags = request.TagIds != null && request.TagIds.Any()
                    ? request.TagIds.Select(id => new Tag { TagId = id }).ToList()
                    : new List<Tag>()
            };

            newsArticle.CreatedById = createdById;
            newsArticle.CreatedDate = DateTime.Now;
            _repository.AddNewsArticle(newsArticle);
        }

        public void UpdateNewsArticle(int id, UpdateNewsArticleRequest request, int updatedById)
        {
            var existingArticle = _repository.GetNewsArticleById(id);
            if (existingArticle == null)
            {
                throw new ArgumentException($"News article with ID {id} does not exist.");
            }

            var category = _categoryService.GetCategoryById(request.CategoryId);
            if (category == null)
            {
                throw new ArgumentException($"Category with ID {request.CategoryId} does not exist.");
            }

            // Update properties
            existingArticle.NewsTitle = request.NewsTitle;
            existingArticle.Headline = request.Headline;
            existingArticle.NewsContent = request.NewsContent;
            existingArticle.NewsSource = request.NewsSource;
            existingArticle.CategoryId = request.CategoryId;
            existingArticle.NewsStatus = request.NewsStatus;
            existingArticle.UpdatedById = updatedById;
            existingArticle.ModifiedDate = DateTime.Now;

            // Update tags - tạo lightweight Tag objects với TagId
            existingArticle.Tags = request.TagIds != null && request.TagIds.Any()
                ? request.TagIds.Select(tagId => new Tag { TagId = tagId }).ToList()
                : new List<Tag>();

            _repository.UpdateNewsArticle(existingArticle);
        }

        public void DeleteNewsArticle(int id) => _repository.DeleteNewsArticle(id);
        public List<NewsArticle> SearchNewsArticles(string? title, int? categoryId, string? tagName) => _repository.SearchNewsArticles(title, categoryId, tagName);
    }
}
