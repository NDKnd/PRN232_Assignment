using BOs.DTOs;
using BOs.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OData.Query;
using NguyenDangKhoi_SE1716_A02_BE.sln.Helpers;
using Service;

namespace ThangHN_SE1716_A02_BE.Controllers
{
    [ApiController]
    [Route("api/categories")]
    public class CategoryController : ControllerBase
    {
        private readonly ICategoryService _categoryService;
        public CategoryController(ICategoryService categoryService)
        {
            _categoryService = categoryService;
        }

        [HttpGet("odata")]
        [EnableQuery]
        [AllowAnonymous]
        public IActionResult GetOData()
        {
            var categories = _categoryService.GetAllCategories().AsQueryable();
            return Ok(categories);
        }

        [HttpGet]
        [Authorize]
        public IActionResult GetAllCategories()
        {
            var categories = _categoryService.GetAllCategories();
            return ResponseHelper.Success(categories, "Categories retrieved successfully");
        }

        [HttpGet("{id}")]
        [Authorize]
        public IActionResult GetCategoryById(int id)
        {
            var category = _categoryService.GetCategoryById(id);
            if (category == null)
                return ResponseHelper.NotFound("Category not found");
            return ResponseHelper.Success(category, "Category retrieved successfully");
        }

        [HttpPost]
        [Authorize(Roles = "1")]
        public IActionResult CreateCategory([FromBody] CreateCategoryRequest request)
        {
            if (!ModelState.IsValid)
                return ResponseHelper.ValidationError(ModelState);

            _categoryService.AddCategory(request);
            return ResponseHelper.Created(null, "Category created successfully");
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "1")]
        public IActionResult UpdateCategory(int id, [FromBody] UpdateCategoryRequest request)
        {
            var existing = _categoryService.GetCategoryById(id);
            if (existing == null)
                return ResponseHelper.NotFound("Category not found");

            if (!ModelState.IsValid)
                return ResponseHelper.ValidationError(ModelState);

            _categoryService.UpdateCategory(id, request);
            var updatedCategory = _categoryService.GetCategoryById(id);
            return ResponseHelper.Success(updatedCategory, "Category updated successfully");
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "1")]
        public IActionResult DeleteCategory(int id)
        {
            var existing = _categoryService.GetCategoryById(id);
            if (existing == null)
                return ResponseHelper.NotFound("Category not found");

            _categoryService.DeleteCategory(id);
            return ResponseHelper.Success(null, "Category deleted successfully");
        }

        [HttpGet("search")]
        [Authorize(Roles = "1")]
        public IActionResult SearchCategories([FromQuery] string? name)
        {
            var categories = _categoryService.SearchCategories(name);
            return ResponseHelper.Success(categories, "Categories searched successfully");
        }
    }
}
