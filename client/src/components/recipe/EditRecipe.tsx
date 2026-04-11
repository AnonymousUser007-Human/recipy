import React, { useState, ChangeEvent, FormEvent, useEffect } from 'react';
import ClientLayout from "../../layout/ClientLayout";
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Trash2 } from 'lucide-react';
import VITE_API_URL from '../env/envKey';
import { Select } from '../ui/Select';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { HiddenField } from '../ui/HiddenField';
import { FileInput } from '../ui/FileInput';
import { Switch } from '../ui/Switch';
import { parseCrudError } from '../../api/crudError';
import { CrudErrorModal } from '../ui/CrudErrorModal';
import { TagAutocomplete } from '../ui/TagAutocomplete';

const fieldClass = 'py-2.5 text-sm placeholder:text-muted';
const ingredientLabelClass = 'my-1 text-xs text-muted';

interface RecipeState {
     title: string;
     description: string;
     prep_time: string;
     cook_time: string;
     ingredients: {
          name: string;
          quantity: string;
     }[];
     instructions: string[];
     difficulty: 'easy' | 'medium' | 'hard';
     category_id: string;
     tags: {
          id: number;
          name: string;
     }[];
     image: string; // Changed to string to hold image URL
     newImage: File | null;
     userId: string;
     newCategory: string;
}

interface Category {
     id: number;
     name: string;
}

const EditRecipe: React.FC = () => {
     const { id } = useParams();
     const sessionData = JSON.parse(sessionStorage.getItem("sessionData") ?? "{}");
     const removeButtonStyle =
          'inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-100';
     const addButtonStyle =
          'inline-flex items-center gap-1 rounded-full border border-border bg-surface px-3 py-2 text-sm font-medium text-ink transition hover:bg-paper';
     const { t } = useTranslation();

     const [categoriesData, setCategoriesData] = useState<Category[]>([]);
     const [recipe, setRecipe] = useState<RecipeState>({
          title: '',
          description: '',
          prep_time: '',
          cook_time: '',
          ingredients: [{ name: '', quantity: '' }],
          instructions: [''],
          difficulty: 'medium',
          category_id: '',
          newCategory: '',
          tags: [{ id: 0, name: '' }],
          image: '',
          newImage: null,
          userId: sessionData.userdata.id,
     });

     const [showOtherCategoryInput, setShowOtherCategoryInput] = useState(false);
     const [crudModal, setCrudModal] = useState<{ title: string; message: string; details?: unknown } | null>(null);

     const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
          const { name, value } = e.target;
          setRecipe({ ...recipe, [name]: value });
     };

     const handleIngredientNameChange = (index: number, value: string) => {
          const newIngredients = [...recipe.ingredients];
          newIngredients[index] = { ...newIngredients[index], name: value };
          setRecipe({ ...recipe, ingredients: newIngredients });
     };

     const handleIngredientQuantityChange = (index: number, value: string) => {
          const newIngredients = [...recipe.ingredients];
          newIngredients[index] = { ...newIngredients[index], quantity: value };
          setRecipe({ ...recipe, ingredients: newIngredients });
     };

     const handleInstructionChange = (index: number, value: string) => {
          const newInstructions = [...recipe.instructions];
          newInstructions[index] = value;
          setRecipe({ ...recipe, instructions: newInstructions });
     };

     const addIngredient = () => {
          setRecipe({ ...recipe, ingredients: [...recipe.ingredients, { name: '', quantity: '' }] });
     };

     const removeIngredient = (index: number) => {
          const newIngredients = [...recipe.ingredients];
          newIngredients.splice(index, 1);
          setRecipe({ ...recipe, ingredients: newIngredients });
     };

     const addInstruction = () => {
          setRecipe({ ...recipe, instructions: [...recipe.instructions, ''] });
     };

     const removeInstruction = (index: number) => {
          const newInstructions = [...recipe.instructions];
          newInstructions.splice(index, 1);
          setRecipe({ ...recipe, instructions: newInstructions });
     };

     const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
          e.preventDefault();

          try {
               const response = await axios.put(`${VITE_API_URL}/api/recipe/${id}`, {
                    title: recipe.title,
                    description: recipe.description,
                    prep_time: recipe.prep_time,
                    cook_time: recipe.cook_time,
                    ingredients: recipe.ingredients,
                    instructions: recipe.instructions,
                    difficulty: recipe.difficulty,
                    tags: recipe.tags,
                    userId: recipe.userId,
                    category_id: recipe.category_id,
                    newCategory: recipe.newCategory,
               });

               if (response.data.isUpdated) {
                    toast.success(t('toast_recipe_updated'));
               } else {
                    toast.error(t('toast_recipe_update_failed'));
               }
          } catch (error) {
               console.error('Error updating recipe:', error);
               const p = parseCrudError(error, t("toast_recipe_update_failed"));
               if (!p.hasResponse) toast.error(t("crud_network_error"));
               else setCrudModal({ title: t("crud_error_title"), message: p.message, details: p.details });
          }
     };

     const handleNewImageChange = (e: ChangeEvent<HTMLInputElement>) => {
          if (e.target.files && e.target.files.length > 0) {
               setRecipe({ ...recipe, newImage: e.target.files[0] });
          }
     };

     const handleImageUpload = async () => {
          if (!recipe.newImage) {
               toast.error(t('toast_recipe_image_failed'));
               return;
          }
          const formData = new FormData();
          formData.append('newImage', recipe.newImage);

          try {
               const response = await axios.post(`${VITE_API_URL}/api/recipe/${id}/image`, formData, {
                    headers: {
                         'Content-Type': 'multipart/form-data',
                    },
               });

               if (response.data.newImageSaved) {
                    toast.success(t('toast_recipe_image_updated'));
                    fetchRecipe();
               } else {
                    toast.error(t('toast_recipe_image_failed'));
               }
          } catch (error) {
               console.error('Error uploading image:', error);
               const p = parseCrudError(error, t("toast_recipe_image_failed"));
               if (!p.hasResponse) toast.error(t("crud_network_error"));
               else setCrudModal({ title: t("crud_error_title"), message: p.message, details: p.details });
          }
     };

     const fetchData = async () => {
          try {
               const response = await axios.get(`${VITE_API_URL}/api/category`);
               setCategoriesData(response.data);
          } catch (error) {
               console.error("Error fetching data:", error);
          }
     };

     const fetchRecipe = async () => {
          try {
               const recipe = await axios.get(`${VITE_API_URL}/api/recipe/${id}`);
               setRecipe(recipe.data);
          } catch (error) {
               console.error('Error fetching recipe : ', error);
          }
     }

     useEffect(() => {

          fetchData();
          fetchRecipe();

     }, []);

     return (
          <ClientLayout>
               <motion.div
                    className="panel mx-auto max-w-4xl p-6 sm:p-10"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
               >
                    <h1 className="mb-6 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{t('update_recipe')}</h1>
                    <form onSubmit={handleSubmit} className="space-y-6">
                         <HiddenField name="userId" value={recipe.userId} />
                         <Input
                              label={t('recipe_name')}
                              type="text"
                              name="title"
                              value={recipe.title}
                              onChange={handleChange}
                              className={fieldClass}
                              labelClassName="mb-2 block text-sm font-medium text-ink"
                              required
                              placeholder="Pizza monza"
                         />

                         <Textarea
                              label={t('description')}
                              name="description"
                              value={recipe.description}
                              onChange={handleChange}
                              className={fieldClass}
                              labelClassName="mb-2 block text-sm font-medium text-ink"
                              rows={3}
                              placeholder="Perfect..."
                         />

                         <div className="flex gap-4">
                              <div className="flex-1">
                                   <Input
                                        label={`${t('prep_time')} (minutes)`}
                                        type="number"
                                        name="prep_time"
                                        value={recipe.prep_time}
                                        onChange={handleChange}
                                        className={fieldClass}
                                        labelClassName="mb-2 block text-sm font-medium text-ink"
                                        placeholder="20"
                                   />
                              </div>
                              <div className="flex-1">
                                   <Input
                                        label={`${t('cook_time')} (minutes)`}
                                        type="number"
                                        name="cook_time"
                                        value={recipe.cook_time}
                                        onChange={handleChange}
                                        className={fieldClass}
                                        labelClassName="mb-2 block text-sm font-medium text-ink"
                                        placeholder="15"
                                   />
                              </div>
                         </div>

                         <div>
                              <h3 className="mb-2 text-sm font-semibold text-ink">{t('ingredients')}</h3>
                              {recipe.ingredients.map((ingredient, index) => (
                                   <div key={index} className="mb-4 flex flex-col rounded-lg border border-border bg-surface/50 p-3">
                                        <div className="mb-2 flex w-full flex-col sm:mb-2">
                                             <Input
                                                  label={t('name')}
                                                  type="text"
                                                  value={ingredient.name}
                                                  onChange={(e) => handleIngredientNameChange(index, e.target.value)}
                                                  className={fieldClass}
                                                  labelClassName={ingredientLabelClass}
                                                  required
                                                  placeholder="Oignon"
                                             />
                                        </div>
                                        <div className="flex w-full flex-col">
                                             <Input
                                                  label={t('quantity')}
                                                  type="text"
                                                  value={ingredient.quantity}
                                                  onChange={(e) => handleIngredientQuantityChange(index, e.target.value)}
                                                  className={fieldClass}
                                                  labelClassName={ingredientLabelClass}
                                                  required
                                                  placeholder="1/2 portion"
                                             />
                                        </div>
                                        {index !== 0 && (
                                             <button type="button" className={`mt-2 ${removeButtonStyle}`} onClick={() => removeIngredient(index)}>
                                                  <Trash2 className="h-4 w-4" /> {t('remove')}
                                             </button>
                                        )}
                                   </div>
                              ))}
                              <button type="button" onClick={addIngredient} className={addButtonStyle}>
                                   <Plus className="h-4 w-4" /> {t('add_ingredient')}
                              </button>
                         </div>

                         <div>
                              <label className="mb-2 block text-sm font-medium text-ink">{t('instructions')}</label>
                              {recipe.instructions.map((instruction, index) => (
                                   <div key={index} className="mb-4 flex flex-col">
                                        <Textarea
                                             value={instruction}
                                             onChange={(e) => handleInstructionChange(index, e.target.value)}
                                             className={fieldClass}
                                             rows={3}
                                        />
                                        {index !== 0 && (
                                             <button type="button" className={`mt-2 ${removeButtonStyle}`} onClick={() => removeInstruction(index)}>
                                                  <Trash2 className="h-4 w-4" /> {t('remove')}
                                             </button>
                                        )}
                                   </div>
                              ))}
                              <button type="button" onClick={addInstruction} className={addButtonStyle}>
                                   <Plus className="h-4 w-4" /> {t('add_instruction')}
                              </button>
                         </div>

                         <div>
                              <Select
                                   label={t('difficulty')}
                                   name="difficulty"
                                   value={recipe.difficulty}
                                   onChange={handleChange}
                                   options={[
                                        { value: 'easy', label: t('easy') },
                                        { value: 'medium', label: t('medium') },
                                        { value: 'hard', label: t('hard') },
                                   ]}
                              />
                         </div>

                         <div>
                              <span className="mb-2 block text-sm font-medium text-ink">{t('category_cuisine')}</span>
                              <div className="flex flex-row flex-wrap items-center gap-2">
                                   <Select
                                        name="category_id"
                                        value={recipe.category_id}
                                        onChange={handleChange}
                                        disabled={showOtherCategoryInput}
                                        options={categoriesData.map((category) => ({
                                             value: category.id,
                                             label: category.name,
                                        }))}
                                        wrapperClassName="min-w-0 flex-1"
                                   />

                                   <div className={`flex shrink-0 items-center gap-2 ${addButtonStyle}`}>
                                        <span className="text-sm">{t('other')}</span>
                                        <Switch
                                             checked={showOtherCategoryInput}
                                             onCheckedChange={setShowOtherCategoryInput}
                                             aria-label={t('other')}
                                             wrapperClassName="!w-auto"
                                        />
                                   </div>
                              </div>
                              {showOtherCategoryInput && (
                                   <Input
                                        type="text"
                                        value={recipe.newCategory}
                                        onChange={(e) => setRecipe({ ...recipe, newCategory: e.target.value })}
                                        className={`${fieldClass} mt-2`}
                                        placeholder={t('new_category_placeholder')}
                                   />
                              )}
                         </div>
                         <TagAutocomplete
                              label={t("tags")}
                              hint={t("tags_search_hint")}
                              value={recipe.tags.filter((x) => x.name.trim()).map((x) => x.name)}
                              onChange={(names) =>
                                   setRecipe((prev) => ({
                                        ...prev,
                                        tags:
                                             names.length > 0
                                                  ? names.map((name) => {
                                                             const old = prev.tags.find(
                                                                  (o) => o.name.toLowerCase() === name.toLowerCase()
                                                             );
                                                             return old ?? { id: 0, name };
                                                        })
                                                  : [{ id: 0, name: "" }],
                                   }))
                              }
                         />
                         <button type="submit" className="w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground shadow-sm transition hover:opacity-95 sm:text-sm">
                              {t('update')}
                         </button>
                    </form>
                    <hr className='mt-8 border-border' />
                    <form action="">
                         <div>
                              <span className="mb-2 mt-8 block text-sm font-medium text-ink">Upload a new image</span>
                              <div className="flex flex-col justify-between gap-4 space-y-2 md:flex-col lg:flex-row lg:space-x-4">
                                   <img src={`${VITE_API_URL}/api/images/${recipe.image}`} alt="" className="max-h-52 rounded-lg object-cover sm:w-3/4" />
                                   <div className="flex flex-col gap-2">
                                        <FileInput
                                             name="newImage"
                                             accept="image/*"
                                             hideFileName
                                             buttonLabel={t("upload_image")}
                                             onChange={handleNewImageChange}
                                        />
                                        <button type="button" onClick={handleImageUpload} className="w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground transition hover:opacity-95 sm:text-sm">{t('update')}</button>
                                   </div>
                              </div>
                         </div>
                    </form>
                    <CrudErrorModal
                         open={crudModal != null}
                         title={crudModal?.title ?? ""}
                         message={crudModal?.message ?? ""}
                         details={crudModal?.details}
                         onClose={() => setCrudModal(null)}
                         closeLabel={t("close")}
                    />
               </motion.div>
          </ClientLayout>
     );
};

export default EditRecipe;