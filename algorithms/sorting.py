
def get_title_key(movie):
    return movie["title"].casefold()


def merge(movies, temp, left, mid, right):
    i = left
    j = mid + 1
    k = left

    while i <= mid and j <= right:
        if get_title_key(movies[i]) <= get_title_key(movies[j]):
            temp[k] = movies[i]
            i += 1
        else:
            temp[k] = movies[j]
            j += 1
        k += 1

    while i <= mid:
        temp[k] = movies[i]
        i += 1
        k += 1

    while j <= right:
        temp[k] = movies[j]
        j += 1
        k += 1

    for index in range(left, right + 1):
        movies[index] = temp[index]


def merge_sort_recursive(movies, temp, left, right):
    if left >= right:
        return

    mid = (left + right) // 2

    merge_sort_recursive(movies, temp, left, mid)
    merge_sort_recursive(movies, temp, mid + 1, right)
    merge(movies, temp, left, mid, right)


def merge_sort_movies(movies):
    result = movies.copy()

    if len(result) <= 1:
        return result

    temp = result.copy()

    merge_sort_recursive(result, temp, 0, len(result) - 1)

    return result