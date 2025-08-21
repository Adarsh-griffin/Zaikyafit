const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini AI with API key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// GET /api/gemini/test - Test endpoint
router.get('/test', (req, res) => {
  res.json({ 
    message: 'Gemini AI route is working!',
    model: 'gemini-2.5-pro'
  });
});

// POST /api/gemini/generate-recipe - Generate recipe using Gemini AI
router.post('/generate-recipe', async (req, res) => {
  try {
    const { ingredients, mealType, diet, cuisine, allergies, calorieTarget } = req.body;

    if (!ingredients || ingredients.length === 0) {
      return res.status(400).json({ error: 'Ingredients are required' });
    }

    // Get Gemini Pro model
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });

    // Create detailed prompt for recipe generation
    const prompt = `
Create a detailed recipe using these ingredients: ${ingredients.join(', ')}.

Requirements:
- Meal Type: ${mealType || 'any meal'}
- Diet: ${diet || 'no specific diet'}
- Cuisine: ${cuisine || 'any cuisine'}
- Allergies to avoid: ${allergies && allergies.length > 0 ? allergies.join(', ') : 'none'}
- Target Calories: ${calorieTarget || 'balanced portion'}

Please provide a JSON response with the following structure:
{
  "title": "Recipe Name",
  "summary": "Brief description of the dish",
  "servings": 2,
  "cookingTime": "30 minutes",
  "extendedIngredients": [
    { "name": "ingredient name", "amount": "measurement" }
  ],
  "steps": [
    "Step 1 instruction",
    "Step 2 instruction"
  ],
  "nutrition": {
    "calories": "estimated calories",
    "protein": "protein content",
    "carbohydrates": "carb content",
    "fat": "fat content"
  },
  "image": "https://via.placeholder.com/600x400?text=Recipe+Image"
}

Make sure the recipe:
1. Uses all or most of the provided ingredients
2. Is practical and easy to follow
3. Considers dietary restrictions and allergies
4. Has appropriate portion sizes for the calorie target
5. Uses Indian cooking methods and spices when possible
6. Provides accurate nutritional estimates
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Extract JSON from the response
    let recipe;
    try {
      // Try to parse the response as JSON
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        recipe = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('JSON parsing error:', parseError);
      // Fallback - create a basic recipe structure
      recipe = {
        title: `Recipe with ${ingredients.join(', ')}`,
        summary: text.substring(0, 200) + '...',
        servings: 2,
        cookingTime: '30 minutes',
        extendedIngredients: ingredients.map(ing => ({
          name: ing,
          amount: '1 cup'
        })),
        steps: text.split('\n').filter(line => 
          line.trim().length > 10 && 
          (line.includes('1.') || line.includes('2.') || line.includes('Step'))
        ).slice(0, 8),
        nutrition: {
          calories: calorieTarget || '400',
          protein: '15g',
          carbohydrates: '45g',
          fat: '12g'
        },
        image: 'https://via.placeholder.com/600x400?text=Recipe+Image'
      };
    }

    // Validate required fields
    if (!recipe.title) recipe.title = `Recipe with ${ingredients.slice(0, 2).join(' & ')}`;
    if (!recipe.steps || recipe.steps.length === 0) {
      recipe.steps = [
        'Prepare all ingredients',
        'Cook according to your preferred method',
        'Season and serve hot'
      ];
    }

    res.json({ 
      success: true,
      recipe: recipe,
      model: 'gemini-2.5-pro'
    });

  } catch (error) {
    console.error('Gemini AI error:', error);
    
    let errorMessage = 'Failed to generate recipe with AI';
    if (error.message.includes('API key')) {
      errorMessage = 'AI service configuration error';
    } else if (error.message.includes('quota')) {
      errorMessage = 'AI service quota exceeded, please try again later';
    } else if (error.message.includes('network')) {
      errorMessage = 'Network error connecting to AI service';
    }

    res.status(500).json({ 
      error: errorMessage,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// POST /api/gemini/improve-recipe - Improve existing recipe
router.post('/improve-recipe', async (req, res) => {
  try {
    const { recipe, improvement_request } = req.body;

    if (!recipe || !improvement_request) {
      return res.status(400).json({ error: 'Recipe and improvement request are required' });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });

    const prompt = `
Given this recipe: ${JSON.stringify(recipe)}

User wants to: ${improvement_request}

Please provide an improved version in JSON format with the same structure as the original recipe.
Make sure to maintain the original structure while implementing the requested improvements.
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Extract JSON from the response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const improvedRecipe = jsonMatch ? JSON.parse(jsonMatch[0]) : recipe;

    res.json({ 
      success: true,
      recipe: improvedRecipe,
      original: recipe
    });

  } catch (error) {
    console.error('Recipe improvement error:', error);
    res.status(500).json({ 
      error: 'Failed to improve recipe',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;
