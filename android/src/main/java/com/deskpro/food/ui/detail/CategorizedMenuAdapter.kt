package com.deskpro.food.ui.detail

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.core.view.isVisible
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import com.deskpro.food.R
import com.deskpro.food.databinding.ItemMenuCategoryHeaderBinding
import com.deskpro.food.databinding.ItemMenuDishBinding

sealed class MenuListItem {
    data class CategoryHeader(
        val title: String,
        val count: Int,
        val isExpanded: Boolean = true
    ) : MenuListItem()

    data class DishRow(
        val id: String,
        val name: String,
        val description: String,
        val priceInr: Int,
        val isVeg: Boolean,
        val isBestseller: Boolean,
        val imageUrl: String,
        val quantity: Int
    ) : MenuListItem()
}

class CategorizedMenuAdapter(
    private val onToggleCategory: (String) -> Unit,
    private val onQuantityChanged: (dishId: String, delta: Int) -> Unit
) : ListAdapter<MenuListItem, RecyclerView.ViewHolder>(MenuDiffCallback()) {

    companion object {
        private const val VIEW_TYPE_HEADER = 0
        private const val VIEW_TYPE_DISH = 1
    }

    override fun getItemViewType(position: Int): Int = when (getItem(position)) {
        is MenuListItem.CategoryHeader -> VIEW_TYPE_HEADER
        is MenuListItem.DishRow -> VIEW_TYPE_DISH
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): RecyclerView.ViewHolder {
        val inflater = LayoutInflater.from(parent.context)
        return when (viewType) {
            VIEW_TYPE_HEADER -> HeaderViewHolder(
                ItemMenuCategoryHeaderBinding.inflate(inflater, parent, false)
            )
            else -> DishViewHolder(
                ItemMenuDishBinding.inflate(inflater, parent, false)
            )
        }
    }

    override fun onBindViewHolder(holder: RecyclerView.ViewHolder, position: Int) {
        when (val item = getItem(position)) {
            is MenuListItem.CategoryHeader -> (holder as HeaderViewHolder).bind(item)
            is MenuListItem.DishRow -> (holder as DishViewHolder).bind(item)
        }
    }

    inner class HeaderViewHolder(
        private val binding: ItemMenuCategoryHeaderBinding
    ) : RecyclerView.ViewHolder(binding.root) {
        fun bind(header: MenuListItem.CategoryHeader) {
            binding.tvCategoryTitle.text = "${header.title} (${header.count})"
            binding.ivExpandChevron.rotation = if (header.isExpanded) 0f else 180f
            binding.root.setOnClickListener { onToggleCategory(header.title) }
        }
    }

    inner class DishViewHolder(
        private val binding: ItemMenuDishBinding
    ) : RecyclerView.ViewHolder(binding.root) {
        fun bind(dish: MenuListItem.DishRow) {
            binding.tvDishName.text = dish.name
            binding.tvDishPrice.text = "₹${dish.priceInr}"
            binding.tvDishDescription.text = dish.description
            binding.tvBestseller.isVisible = dish.isBestseller
            binding.ivDietaryBadge.setImageResource(
                if (dish.isVeg) R.drawable.ic_veg_indicator else R.drawable.ic_non_veg_indicator
            )

            // Toggle between ADD button and quantity stepper
            val hasQuantity = dish.quantity > 0
            binding.btnAdd.visibility = if (hasQuantity) View.GONE else View.VISIBLE
            binding.layoutQuantityStepper.visibility = if (hasQuantity) View.VISIBLE else View.GONE
            binding.tvQuantity.text = dish.quantity.toString()

            binding.btnAdd.setOnClickListener { onQuantityChanged(dish.id, +1) }
            binding.btnIncreaseQty.setOnClickListener { onQuantityChanged(dish.id, +1) }
            binding.btnDecreaseQty.setOnClickListener { onQuantityChanged(dish.id, -1) }
        }
    }

    class MenuDiffCallback : DiffUtil.ItemCallback<MenuListItem>() {
        override fun areItemsTheSame(oldItem: MenuListItem, newItem: MenuListItem): Boolean =
            when {
                oldItem is MenuListItem.CategoryHeader && newItem is MenuListItem.CategoryHeader ->
                    oldItem.title == newItem.title
                oldItem is MenuListItem.DishRow && newItem is MenuListItem.DishRow ->
                    oldItem.id == newItem.id
                else -> false
            }

        override fun areContentsTheSame(oldItem: MenuListItem, newItem: MenuListItem): Boolean =
            oldItem == newItem
    }
}
