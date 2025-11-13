using Azure.Core;
using BOs.DTOs;
using BOs.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OData.Query;
using NguyenDangKhoi_SE1716_A02_BE.sln.Helpers;
using Service;
using System.Security.Claims;

namespace ThangHN_SE1716_A02_BE.Controllers
{
    [ApiController]
    [Route("api/newsarticles")]
    public class NewsArticleController : ControllerBase
    {
        private readonly INewsArticleService _newsArticleService;
        public NewsArticleController(INewsArticleService newsArticleService)
        {
            _newsArticleService = newsArticleService;
        }

        [HttpGet("odata")]
        [EnableQuery]
        [AllowAnonymous]
        public IActionResult GetOData()
        {
            var articles = _newsArticleService.GetAllNewsArticles().AsQueryable();
            return Ok(articles);
        }

        [HttpGet]
        [Authorize]
        public IActionResult GetAllNewsArticles()
        {
            var articles = _newsArticleService.GetActiveNewsArticles();
            return ResponseHelper.Success(articles, "News articles retrieved successfully");
        }

        [HttpGet("{id}")]
        [Authorize]
        public IActionResult GetNewsArticleById(int id)
        {
            var article = _newsArticleService.GetNewsArticleById(id);
            if (article == null)
                return ResponseHelper.NotFound("News article not found");
            return ResponseHelper.Success(article, "News article retrieved successfully");
        }

        [HttpPost]
        [Authorize(Roles = "1,2")]
        public IActionResult CreateNewsArticle([FromBody] CreateNewsArticleRequest request)
        {
            if (!ModelState.IsValid)
                return ResponseHelper.ValidationError(ModelState);

            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            _newsArticleService.AddNewsArticle(request, userId);
            return ResponseHelper.Created(null, "News article created successfully");
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "1,2")]
        public IActionResult UpdateNewsArticle(int id, [FromBody] UpdateNewsArticleRequest request)
        {
            var existing = _newsArticleService.GetNewsArticleById(id);
            if (existing == null)
                return ResponseHelper.NotFound("News article not found");

            if (!ModelState.IsValid)
                return ResponseHelper.ValidationError(ModelState);

            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            _newsArticleService.UpdateNewsArticle(id, request, userId);

            var updatedArticle = _newsArticleService.GetNewsArticleById(id);
            return ResponseHelper.Success(updatedArticle, "News article updated successfully");
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "1,2")]
        public IActionResult DeleteNewsArticle(int id)
        {
            var existing = _newsArticleService.GetNewsArticleById(id);
            if (existing == null)
                return ResponseHelper.NotFound("News article not found");

            _newsArticleService.DeleteNewsArticle(id);
            return ResponseHelper.Success(null, "News article deleted successfully");
        }

        [HttpGet("search")]
        [Authorize]
        public IActionResult SearchNewsArticles([FromQuery] string? title, [FromQuery] int? categoryId, [FromQuery] string? tagName)
        {
            var articles = _newsArticleService.SearchNewsArticles(title, categoryId, tagName);
            return ResponseHelper.Success(articles, "Search results retrieved successfully");
        }

        [HttpGet("report")]
        [Authorize(Roles = "0")]
        public IActionResult GetNewsReport([FromQuery] DateTime startDate, [FromQuery] DateTime endDate)
        {
            var articles = _newsArticleService.GetNewsArticlesByDateRange(startDate, endDate)
                .OrderByDescending(na => na.CreatedDate);
            return ResponseHelper.Success(articles, "News report generated successfully");
        }
    }
}
