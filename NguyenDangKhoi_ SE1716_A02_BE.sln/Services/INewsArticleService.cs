using BOs.DTOs;
using BOs.Models;

namespace Service
{
    public interface INewsArticleService
    {
        void AddNewsArticle(CreateNewsArticleRequest newsArticle, int createdById);
        void DeleteNewsArticle(int id);
        List<NewsArticle> GetActiveNewsArticles();
        List<NewsArticle> GetAllNewsArticles();
        NewsArticle GetNewsArticleById(int id);
        List<NewsArticle> GetNewsArticlesByCreatedBy(int createdById);
        List<NewsArticle> GetNewsArticlesByDateRange(DateTime startDate, DateTime endDate);
        List<NewsArticle> SearchNewsArticles(string? title, int? categoryId, string? tagName);
        void UpdateNewsArticle(int id, UpdateNewsArticleRequest request, int updatedById);
    }
}