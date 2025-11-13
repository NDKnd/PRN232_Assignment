using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BOs.DTOs
{
    public class CreateCategoryRequest
    {
        [Required(ErrorMessage = "Category name is required")]
        [StringLength(100, MinimumLength = 1,
            ErrorMessage = "Category name must be between 1 and 100 characters")]
        public string CategoryName { get; set; } = string.Empty;
        [StringLength(255,
            ErrorMessage = "Category description cannot exceed 255 characters")]
        public string? CategoryDescription { get; set; }
        [Range(1, int.MaxValue,
            ErrorMessage = "Parent category ID must be positive")]
        public int? ParentCategoryId { get; set; }
        public bool IsActive { get; set; } = true;
    }
}
